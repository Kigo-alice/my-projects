import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import OpenAI from 'openai';
import { z } from 'zod';

// Reserved for future validation of additional fields
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const formSchema = z.object({});

async function base64FromFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return buffer.toString('base64');
}

async function getWeather(lat: number, lon: number) {
  const base = process.env.OPEN_METEO_API_BASE || 'https://api.open-meteo.com/v1/forecast';
  const url = `${base}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,soil_moisture_0_to_10cm`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  // Simple cookie-based daily limit for Free users (5/day)
  const cookieStore = await cookies();
  const today = new Date().toISOString().slice(0, 10);
  const lastDate = cookieStore.get('lw_scan_date')?.value;
  const countStr = cookieStore.get('lw_scan_count')?.value;
  const currentCount = lastDate === today ? Number(countStr || '0') : 0;
  if (currentCount >= 5) {
    return NextResponse.json({ error: 'Daily scan limit reached (Free: 5/day).' }, { status: 429 });
  }
  const form = await req.formData();
  const file = form.get('file');
  const lat = Number(form.get('lat')) || null;
  const lon = Number(form.get('lon')) || null;

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  // Convert image to base64 for vision models
  const b64 = await base64FromFile(file);
  const mime = file.type || 'image/jpeg';
  const dataUrl = `data:${mime};base64,${b64}`;

  const provider = (process.env.AI_PROVIDER || 'OPENAI').toUpperCase();
  let visionResponse: string | null = null;

  try {
    if (provider === 'OPENAI' && process.env.OPENAI_API_KEY) {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const chat = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You analyze soil imagery to estimate texture, color, degradation signs, fertility, moisture, organic matter, and produce a Land Health Index (0-100%) plus concise recommendations. Consider provided weather context if available.'
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: `Analyze this soil/land image. Return JSON with keys: landHealthIndex (0-100), fertility, moistureLevel, organicMatterScore, degradationSigns, vegetationCoverEstimate, summary, recommendations (array).` },
              { type: 'image_url', image_url: { url: dataUrl } },
            ] as unknown as OpenAI.ChatCompletionContentPart[],
          },
        ],
        temperature: 0.2,
      });
      visionResponse = chat.choices[0]?.message?.content;
    } else {
      return NextResponse.json({ error: 'AI provider not configured' }, { status: 500 });
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : 'AI error';
    return NextResponse.json({ error: message }, { status: 500 });
  }

  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(visionResponse || '{}') as Record<string, unknown>;
  } catch {
    parsed = { raw: visionResponse } as Record<string, unknown>;
  }

  // Fetch weather if coords provided
  let weather: { current?: Record<string, unknown> } | null = null;
  if (lat && lon) {
    weather = await getWeather(lat, lon);
    (parsed as Record<string, unknown>).weather = weather?.current || null;
  }

  const res = NextResponse.json(parsed);
  // increment daily counter
  res.cookies.set('lw_scan_date', today, { path: '/', sameSite: 'lax' });
  res.cookies.set('lw_scan_count', String(currentCount + 1), { path: '/', sameSite: 'lax' });
  return res;
}
