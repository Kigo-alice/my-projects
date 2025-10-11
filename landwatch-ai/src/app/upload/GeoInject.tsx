"use client";
import { useEffect, useState } from 'react';

export default function GeoInject({ onCoords }: { onCoords: (lat: number, lon: number) => void }) {
  const [status, setStatus] = useState<string>('');
  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('Geolocation unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition((pos) => {
      setStatus('');
      onCoords(pos.coords.latitude, pos.coords.longitude);
    }, () => setStatus('Permission denied'));
  }, [onCoords]);
  return status ? <div className="text-xs text-neutral-500">{status}</div> : null;
}
