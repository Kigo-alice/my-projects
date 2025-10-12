"use client";
import { useState, useCallback } from 'react';
import GeoInject from './GeoInject';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [progress, setProgress] = useState<string[]>([]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setResult(null);
    setError(null);
    if (f) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  };

  const onAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setProgress([]);
    let ws: WebSocket | null = null;
    try {
      try {
        const base = process.env.NEXT_PUBLIC_BACKEND_URL || '';
        if (base) {
          const wsBase = base.startsWith('https') ? base.replace('https', 'wss') : base.replace('http', 'ws');
          ws = new WebSocket(`${wsBase}/ws/updates`);
          ws.onmessage = (ev) => {
            try {
              const data = JSON.parse(ev.data);
              if (data?.status) setProgress((p) => [...p, String(data.status)]);
            } catch {
              setProgress((p) => [...p, 'update']);
            }
          };
        }
      } catch {}
      const body = new FormData();
      body.append('file', file);
      if (coords) {
        body.append('lat', String(coords.lat));
        body.append('lon', String(coords.lon));
      }
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body,
      });
      if (!res.ok) throw new Error('Analysis failed');
      const json = await res.json();
      // attach location to feed downstream insights
      if (coords && typeof json === 'object') {
        (json as any).location = coords;
      }
      setResult(json);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Something went wrong';
      setError(message);
    } finally {
      try { ws?.close(); } catch {}
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-semibold">Upload soil or land image</h1>
      <GeoInject onCoords={useCallback((lat, lon) => setCoords({ lat, lon }), [])} />
      <input type="file" accept="image/*" onChange={onFileChange} />
      {preview && (
        <img src={preview} alt="preview" className="w-full max-h-80 object-contain rounded border dark:border-neutral-800" />
      )}
      <button disabled={!file || loading} onClick={onAnalyze} className="px-4 py-2 rounded bg-neutral-900 text-white disabled:opacity-50">
        {loading ? 'Analyzing…' : 'Analyze'}
      </button>
      {error && <div className="text-sm text-red-600">{error}</div>}
      {progress.length > 0 && (
        <div className="text-xs text-neutral-500">Progress: {progress.join(' → ')}</div>
      )}
      {Boolean(result) && (
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(result as Record<string, unknown>, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
