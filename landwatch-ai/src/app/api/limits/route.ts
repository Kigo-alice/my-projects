import { NextResponse } from 'next/server';
import { getPlanLimits } from '@/lib/plans';
import { cookies } from 'next/headers';

export const runtime = 'edge';

export async function GET() {
  // Basic cookie-based remaining scans for FREE plan
  const cookieStore = await cookies();
  const today = new Date().toISOString().slice(0, 10);
  const lastDate = cookieStore.get('lw_scan_date')?.value;
  const countStr = cookieStore.get('lw_scan_count')?.value;
  const count = lastDate === today ? Number(countStr || '0') : 0;
  const plan = 'FREE' as const;
  const limits = getPlanLimits(plan);
  const remaining = isFinite(limits.dailyScans as number) ? Math.max(0, (limits.dailyScans as number) - count) : Infinity;
  return NextResponse.json({ plan, limits, remainingScans: remaining });
}
