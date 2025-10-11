"use client";
import { useState } from 'react';

export default function InsightAssistant({ lastResult }: { lastResult?: unknown }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<Array<{role: 'user' | 'assistant', content: string}>>([]);
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    setLoading(true);
    const payload: Record<string, unknown> = {
      soil: (lastResult as Record<string, unknown>) || {},
      question: input,
    };
    if (lastResult && typeof lastResult === 'object' && 'weather' in (lastResult as Record<string, unknown>)) {
      const lr = lastResult as Record<string, unknown>;
      if ('weather' in lr) {
        payload.weather = lr.weather as unknown;
      }
    }
    const res = await fetch('/api/insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    setHistory((h) => [...h, { role: 'user', content: input }, { role: 'assistant', content: json.text }]);
    setInput('');
    setLoading(false);
  };

  return (
    <div className="border rounded-lg p-3 dark:border-neutral-800">
      <div className="font-medium mb-2">Insight Assistant</div>
      <div className="space-y-2 max-h-64 overflow-auto">
        {history.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
            <div className={`inline-block px-3 py-2 rounded ${m.role === 'user' ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'bg-neutral-100 dark:bg-neutral-800'}`}>
              {m.content}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 border rounded px-3 py-2 bg-white dark:bg-neutral-900" placeholder="Ask about soil health…" />
        <button disabled={loading || !input} onClick={ask} className="px-3 py-2 rounded bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">Ask</button>
      </div>
    </div>
  );
}
