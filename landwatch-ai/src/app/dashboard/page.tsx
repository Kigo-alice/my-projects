import Link from 'next/link';
import { createClientSupabaseServer } from '@/lib/supabaseServer';
import MapSection from './MapSection';
import InsightPanel from './InsightPanel';
import DashboardWeather from './DashboardWeather';

export default async function DashboardPage() {
  const supabase = await createClientSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="max-w-xl mx-auto mt-12">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-300">Please sign in to view your dashboard.</p>
        <Link className="underline" href="/sign-in">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Your Land Health</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <div className="text-sm text-neutral-500">Land Health Index</div>
          <div className="text-3xl font-semibold">--%</div>
        </div>
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <div className="text-sm text-neutral-500">Vegetation Index (NDVI)</div>
          <div className="text-3xl font-semibold">Live</div>
        </div>
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <div className="text-sm text-neutral-500">Moisture / Weather</div>
          <div className="mt-2"><DashboardWeather /></div>
        </div>
      </div>
      <div className="p-4 border rounded-lg dark:border-neutral-800">
        <div className="font-medium mb-2">AI Summary</div>
        <div className="text-sm text-neutral-600 dark:text-neutral-300">No insights yet. Upload an image to get started.</div>
        <div className="mt-3">
          <InsightPanel />
        </div>
      </div>
      <div>
        <div className="font-medium mb-2">Map</div>
        <MapSection />
      </div>
    </div>
  );
}
