import { NextResponse } from 'next/server';

export function middleware() {
  // Placeholder to protect /dashboard and /upload in future based on plan
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard', '/upload'],
};
