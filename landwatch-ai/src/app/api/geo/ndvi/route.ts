import { NextResponse } from 'next/server';

// Placeholder NDVI API route - integrates later with Sentinel Hub or Earth Engine proxy
export const runtime = 'edge';

export async function GET() {
  // For MVP, return a simple mock NDVI value
  return NextResponse.json({ ndvi: 0.52 });
}
