"use client";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';

export default function MapClient() {
  const [position, setPosition] = useState<LatLngExpression | null>(null);
  const [ndvi, setNdvi] = useState<number | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setPosition([pos.coords.latitude, pos.coords.longitude]);
    });
  }, []);

  useEffect(() => {
    (async () => {
      if (!position) return;
      const [lat, lon] = position as [number, number];
      const res = await fetch(`/api/geo/ndvi?lat=${lat}&lon=${lon}`);
      const json = await res.json();
      setNdvi(json.ndvi);
    })();
  }, [position]);

  if (!position) return <div className="text-sm text-neutral-500">Locating…</div>;

  return (
    <div className="h-80 w-full overflow-hidden rounded border dark:border-neutral-800">
      <MapContainer center={position as LatLngExpression} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <Marker position={position as LatLngExpression}>
          <Popup>
            Your location<br />NDVI: {ndvi ?? '--'}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
