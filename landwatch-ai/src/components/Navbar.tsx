import Link from 'next/link';
import { createClientSupabaseServer } from '@/lib/supabaseServer';

export default async function Navbar() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  let user: { id: string } | null = null;
  if (supabaseConfigured) {
    const supabase = await createClientSupabaseServer();
    const {
      data: { user: u },
    } = await supabase.auth.getUser();
    user = u ? { id: u.id } : null;
  }

  return (
    <nav className="w-full border-b border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-neutral-900/70 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-semibold text-lg">Landwatch AI</Link>
          <div className="hidden md:flex items-center gap-4 text-sm text-neutral-600 dark:text-neutral-300">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/upload">Upload</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/about">About</Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <form action={async () => {
              'use server';
              const supabase = await createClientSupabaseServer();
              await supabase.auth.signOut();
            }}>
              <button type="submit" className="px-3 py-1.5 rounded-md text-sm bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">Sign out</button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/sign-in" className="px-3 py-1.5 rounded-md text-sm border border-neutral-300 dark:border-neutral-700">Sign In</Link>
              <Link href="/sign-up" className="px-3 py-1.5 rounded-md text-sm bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
