export default function LandingPage() {
  return (
    <div className="grid gap-8">
      <section className="text-center mt-10">
        <h1 className="text-4xl md:text-5xl font-semibold">Landwatch AI (TerraMind AI)</h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300 max-w-2xl mx-auto">
          Analyze soil health, vegetation cover, and restoration progress with AI.
        </p>
      </section>
      <section className="grid md:grid-cols-3 gap-4">
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <h3 className="font-medium">Soil Imagery Scanner</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-300">Upload soil images for AI-powered analysis and Land Health Index.</p>
        </div>
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <h3 className="font-medium">Dashboard & Map</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-300">Track metrics, NDVI layers, and insights tied to your location.</p>
        </div>
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <h3 className="font-medium">Plans</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-300">Free tier with 5 scans/day, Standard and Premium for unlimited. Global payments supported.</p>
        </div>
      </section>
      <div className="text-center text-sm text-neutral-500">Public site: {process.env.NEXT_PUBLIC_APP_URL || 'configure NEXT_PUBLIC_APP_URL'}</div>
    </div>
  );
}
