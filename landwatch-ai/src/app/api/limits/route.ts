import { NextResponse } from 'next/server';
import { getPlanLimits } from '@/lib/plans';

export const runtime = 'edge';

export async function GET() {
  // TODO: read user/session from Supabase and compute remaining scans
  const plan = 'FREE' as const;
  const limits = getPlanLimits(plan);
  return NextResponse.json({ plan, limits, remainingScans: limits.dailyScans });
}
