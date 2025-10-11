import { NextRequest, NextResponse } from 'next/server';
import { generateInsights } from '@/lib/ai';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const text = await generateInsights(body);
  return NextResponse.json({ text });
}
