"use client";
import InsightAssistant from '@/components/InsightAssistant';

export default function InsightPanel({ result }: { result?: unknown }) {
  return (
    <div className="grid gap-3">
      <div className="text-sm text-neutral-600 dark:text-neutral-300">
        Ask follow-ups or get recommendations on your land conditions.
      </div>
      <InsightAssistant lastResult={result} />
    </div>
  );
}
