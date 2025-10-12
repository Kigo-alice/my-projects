from __future__ import annotations
import io
import os
import json
from datetime import datetime, timedelta
from typing import Optional

import httpx
import numpy as np
import cv2
from fastapi import FastAPI, UploadFile, File, Form, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel

from utils import extract_gps_from_exif, compute_basic_soil_metrics, synthetic_ndvi


APP = FastAPI(title="Landwatch AI Backend", version="0.1.0")

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "*")
APP.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN] if FRONTEND_ORIGIN != "*" else ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

OPEN_METEO_BASE = os.getenv("OPEN_METEO_API_BASE", "https://api.open-meteo.com/v1/forecast")
OPEN_API_KEY = os.getenv("OPEN_API_KEY")


class TrendPoint(BaseModel):
    timestamp: datetime
    ndvi: float


@APP.get("/health")
def health() -> dict:
    return {"status": "ok", "time": datetime.utcnow().isoformat()}


async def fetch_weather(lat: float, lon: float) -> Optional[dict]:
    url = f"{OPEN_METEO_BASE}?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,precipitation,soil_moisture_0_to_10cm"
    async with httpx.AsyncClient(timeout=15) as client:
        res = await client.get(url)
        if res.status_code != 200:
            return None
        return res.json()


@APP.post("/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    lat: Optional[float] = Form(default=None),
    lon: Optional[float] = Form(default=None),
) -> JSONResponse:
    raw = await file.read()

    # Try EXIF GPS if coords not provided
    if lat is None or lon is None:
        gps = extract_gps_from_exif(raw)
        if gps is not None:
            lat, lon = gps

    # Decode image to OpenCV
    np_arr = np.frombuffer(raw, dtype=np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=400, detail="Invalid image data")

    soil_metrics = compute_basic_soil_metrics(img)

    # Weather
    weather = None
    if lat is not None and lon is not None:
        weather = await fetch_weather(lat, lon)

    result = {
        **soil_metrics,
        "location": {"lat": lat, "lon": lon} if lat is not None and lon is not None else None,
        "weather": weather.get("current") if isinstance(weather, dict) else None,
        "summary": "Heuristic analysis based on color, texture, and vegetation proxies.",
        "recommendations": [
            "Maintain ground cover to reduce erosion",
            "Incorporate organic residues to improve organic matter",
            "Consider contour farming on sloped areas",
        ],
    }

    return JSONResponse(result)


@APP.get("/ndvi")
async def ndvi(lat: float, lon: float) -> JSONResponse:
    ndvi_val = synthetic_ndvi(lat, lon)
    return JSONResponse({"ndvi": round(ndvi_val, 3), "lat": lat, "lon": lon, "source": "synthetic"})


@APP.get("/weather")
async def weather(lat: float, lon: float) -> JSONResponse:
    data = await fetch_weather(lat, lon)
    if not data:
        raise HTTPException(status_code=502, detail="Weather provider error")
    return JSONResponse({"lat": lat, "lon": lon, "current": data.get("current")})


@APP.get("/trends")
async def trends(lat: float, lon: float, days: int = 30) -> JSONResponse:
    days = max(7, min(180, days))
    now = datetime.utcnow()
    series = []
    base = synthetic_ndvi(lat, lon)
    for i in range(days):
        t = now - timedelta(days=days - i)
        val = base + 0.1 * np.sin(i / 6.0) + 0.03 * np.random.default_rng(i).normal()
        series.append({"timestamp": t.isoformat(), "ndvi": float(max(-1.0, min(1.0, val)))})
    return JSONResponse({"lat": lat, "lon": lon, "series": series})


class ExportPayload(BaseModel):
    soil: dict
    weather: Optional[dict] = None
    location: Optional[dict] = None
    trends: Optional[dict] = None


@APP.post("/export/report.pdf")
async def export_report(payload: ExportPayload) -> StreamingResponse:
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    from reportlab.lib.units import cm

    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    c.setTitle("Landwatch AI Report")
    c.setFont("Helvetica-Bold", 16)
    c.drawString(2 * cm, height - 2 * cm, "Landwatch AI - Land Health Report")

    c.setFont("Helvetica", 10)
    y = height - 3.2 * cm
    def write_line(text: str):
        nonlocal y
        c.drawString(2 * cm, y, text)
        y -= 0.6 * cm

    write_line(f"Generated: {datetime.utcnow().isoformat()}Z")
    if payload.location:
        write_line(f"Location: {payload.location}")

    write_line("\nSoil Metrics:")
    for k, v in sorted(payload.soil.items()):
        write_line(f" - {k}: {v}")

    if payload.weather:
        write_line("\nWeather (current):")
        for k, v in sorted(payload.weather.items()):
            write_line(f" - {k}: {v}")

    if payload.trends and "series" in payload.trends:
        write_line("\nNDVI Trends (last points):")
        for pt in payload.trends["series"][-5:]:
            write_line(f" - {pt['timestamp']}: {pt['ndvi']}")

    c.showPage()
    c.save()

    buffer.seek(0)
    headers = {"Content-Disposition": "attachment; filename=landwatch_report.pdf"}
    return StreamingResponse(buffer, media_type="application/pdf", headers=headers)


@APP.post("/export/report.csv")
async def export_csv(payload: ExportPayload) -> StreamingResponse:
    import csv
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["section", "key", "value"])
    for k, v in (payload.soil or {}).items():
        writer.writerow(["soil", k, v])
    if payload.weather:
        for k, v in (payload.weather or {}).items():
            writer.writerow(["weather", k, v])
    if payload.trends and isinstance(payload.trends.get("series"), list):
        for pt in payload.trends["series"]:
            writer.writerow(["trend", pt.get("timestamp"), pt.get("ndvi")])
    content = buffer.getvalue()
    headers = {"Content-Disposition": "attachment; filename=landwatch_report.csv"}
    return StreamingResponse(iter([content]), media_type="text/csv", headers=headers)


@APP.get("/open/land-health")
async def open_land_health(lat: float, lon: float, x_api_key: Optional[str] = None) -> JSONResponse:
    # Basic API key check if configured
    expected = OPEN_API_KEY
    provided = x_api_key or None
    if expected and provided != expected:
        raise HTTPException(status_code=401, detail="Invalid API key")

    ndvi_val = synthetic_ndvi(lat, lon)
    return JSONResponse({
        "lat": lat,
        "lon": lon,
        "ndvi": round(ndvi_val, 3),
        "landHealthIndex": round((ndvi_val + 1) / 2 * 100, 1),
        "source": "synthetic"
    })


@APP.websocket("/ws/updates")
async def ws_updates(ws: WebSocket):
    await ws.accept()
    try:
        steps = [
            "received_image",
            "running_opencv_metrics",
            "fetching_weather",
            "computing_index",
            "done",
        ]
        for s in steps:
            await ws.send_json({"status": s, "time": datetime.utcnow().isoformat()})
            await httpx.AsyncClient().aclose()  # yield control briefly
        await ws.close()
    except WebSocketDisconnect:
        pass


# Entry for running locally: uvicorn backend.main:APP --reload --port 8000
