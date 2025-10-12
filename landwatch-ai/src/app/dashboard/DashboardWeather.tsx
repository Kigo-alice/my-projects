"use client";
import { useEffect, useState } from 'react';

export default function DashboardWeather() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
        const json = await res.json();
        setData(json.current || null);
      } catch (e) {
        setError('Failed to load weather');
      }
    }, () => setError('Permission denied'));
  }, []);

  if (error) return <div className="text-sm text-red-600">{error}</div>;
  if (!data) return <div className="text-sm text-neutral-500">Loading…</div>;

  return (
    <div className="text-sm">
      <div>Temp: {data.temperature_2m ?? '--'}°C</div>
      <div>Humidity: {data.relative_humidity_2m ?? '--'}%</div>
      <div>Precip: {data.precipitation ?? '--'} mm</div>
      <div>Soil moisture: {data.soil_moisture_0_to_10cm ?? '--'}</div>
    </div>
  );
}
