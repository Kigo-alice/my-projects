import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_BASE } from '@/app/api/backend/proxy';

// Placeholder NDVI API route - integrates later with Sentinel Hub or Earth Engine proxy
export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  if (!lat || !lon) return NextResponse.json({ error: 'lat/lon required' }, { status: 400 });
  const res = await fetch(`${BACKEND_BASE}/ndvi?lat=${lat}&lon=${lon}`, { cache: 'no-store' });
  const json = await res.json();
  return NextResponse.json(json);
}
