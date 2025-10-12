export default function Home() {
  return (
    <div className="grid gap-8">
      <section className="text-center mt-10">
        <h1 className="text-4xl md:text-5xl font-semibold">Landwatch AI</h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300 max-w-2xl mx-auto">
          AI-powered soil and land health analysis with location and weather context.
        </p>
        <div className="mt-2 text-sm text-neutral-500">App URL: {process.env.NEXT_PUBLIC_APP_URL || 'configure NEXT_PUBLIC_APP_URL'}</div>
      </section>
    </div>
  );
}
