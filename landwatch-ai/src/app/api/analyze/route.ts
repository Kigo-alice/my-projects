import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import OpenAI from 'openai';
import { z } from 'zod';
import { BACKEND_BASE } from '@/app/api/backend/proxy';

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

  // Forward to Python backend for analysis (OpenCV + heuristics)
  const backendForm = new FormData();
  backendForm.append('file', file);
  if (lat && lon) {
    backendForm.append('lat', String(lat));
    backendForm.append('lon', String(lon));
  }
  const be = await fetch(`${BACKEND_BASE}/analyze`, { method: 'POST', body: backendForm, cache: 'no-store' });
  if (!be.ok) {
    const text = await be.text();
    return NextResponse.json({ error: `Backend error: ${text}` }, { status: 500 });
  }
  const parsed = await be.json();

  const res = NextResponse.json(parsed);
  // increment daily counter
  res.cookies.set('lw_scan_date', today, { path: '/', sameSite: 'lax' });
  res.cookies.set('lw_scan_count', String(currentCount + 1), { path: '/', sameSite: 'lax' });
  return res;
}
