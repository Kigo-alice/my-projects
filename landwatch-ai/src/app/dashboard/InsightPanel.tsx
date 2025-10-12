"use client";
import InsightAssistant from '@/components/InsightAssistant';

export default function InsightPanel({ result }: { result?: unknown }) {
  return (
    <div className="grid gap-3">
      <div className="text-sm text-neutral-600 dark:text-neutral-300">
        Ask follow-ups or get recommendations on your land conditions.
      </div>
      <InsightAssistant lastResult={result} />
      <button
        onClick={async () => {
          const payload = { soil: (result as any) || {}, weather: (result as any)?.weather || {}, trends: (result as any)?.trends || {}, location: (result as any)?.location || {} };
          const res = await fetch('/api/export', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'landwatch_report.pdf';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        }}
        className="mt-2 px-3 py-2 rounded border dark:border-neutral-700 text-sm"
      >
        Export PDF Report
      </button>
    </div>
  );
}
