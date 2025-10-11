"use client";
import { useState } from 'react';
import { createClientSupabaseBrowser } from '@/lib/supabaseBrowser';
import Link from 'next/link';

export default function SignUpPage() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const supabase = supabaseConfigured ? createClientSupabaseBrowser() : null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    if (!supabase) {
      setError('Supabase not configured');
      setLoading(false);
      return;
    }
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) setError(error.message);
    else window.location.href = '/dashboard';
  };

  return (
    <div className="max-w-md mx-auto mt-16 p-6 border rounded-lg dark:border-neutral-800">
      <h1 className="text-2xl font-semibold mb-4">Create account</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input className="border rounded px-3 py-2 bg-white dark:bg-neutral-900" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="border rounded px-3 py-2 bg-white dark:bg-neutral-900" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="mt-2 px-4 py-2 rounded bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
          {loading ? 'Creating…' : 'Sign Up'}
        </button>
      </form>
      <p className="mt-3 text-sm">Already have an account? <Link className="underline" href="/sign-in">Sign in</Link></p>
    </div>
  );
}
