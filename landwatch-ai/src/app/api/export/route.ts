import { NextRequest } from 'next/server';
import { BACKEND_BASE } from '@/app/api/backend/proxy';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const payload = await req.json();
  const res = await fetch(`${BACKEND_BASE}/export/report.pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const buffer = Buffer.from(await res.arrayBuffer());
  return new Response(buffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="landwatch_report.pdf"',
      'Cache-Control': 'no-store',
    },
    status: res.status,
  });
}
