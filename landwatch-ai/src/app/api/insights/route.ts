import { NextRequest, NextResponse } from 'next/server';
import { generateInsights } from '@/lib/ai';
import { BACKEND_BASE } from '@/app/api/backend/proxy';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  const body = await req.json();
  // Optionally enrich with trends by location if provided
  if (body && body.soil && body.soil.location && body.soil.location.lat && body.soil.location.lon) {
    try {
      const lat = body.soil.location.lat as number;
      const lon = body.soil.location.lon as number;
      const res = await fetch(`${BACKEND_BASE}/trends?lat=${lat}&lon=${lon}&days=30`, { cache: 'no-store' });
      if (res.ok) {
        const trends = await res.json();
        body.trends = trends;
      }
    } catch {}
  }
  const text = await generateInsights(body);
  return NextResponse.json({ text });
}
