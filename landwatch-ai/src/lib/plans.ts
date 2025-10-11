export type Plan = 'FREE' | 'STANDARD' | 'PREMIUM';

export function getPlanLimits(plan: Plan) {
  if (plan === 'FREE') return { dailyScans: 5 };
  return { dailyScans: Infinity };
}
