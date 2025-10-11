import { NextResponse } from 'next/server';

export async function GET() {
  // Placeholder for OAuth callback if configured in Supabase; redirect to dashboard
  return NextResponse.redirect(new URL('/dashboard', process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'));
}
