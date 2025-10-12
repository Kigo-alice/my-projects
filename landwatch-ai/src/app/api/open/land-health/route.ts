import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_BASE } from '@/app/api/backend/proxy';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  const key = searchParams.get('x_api_key') || undefined;
  if (!lat || !lon) return NextResponse.json({ error: 'lat/lon required' }, { status: 400 });
  const res = await fetch(`${BACKEND_BASE}/open/land-health?lat=${lat}&lon=${lon}${key ? `&x_api_key=${key}` : ''}`, { cache: 'no-store' });
  const json = await res.json();
  return NextResponse.json(json);
}
