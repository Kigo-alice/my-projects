from __future__ import annotations
import io
import math
import random
from typing import Optional, Tuple, Dict, Any

import numpy as np
import cv2
from PIL import Image, ExifTags


def extract_gps_from_exif(image_bytes: bytes) -> Optional[Tuple[float, float]]:
    try:
        img = Image.open(io.BytesIO(image_bytes))
        exif = img._getexif()  # type: ignore[attr-defined]
        if not exif:
            return None
        taglabel = {v: k for k, v in ExifTags.TAGS.items()}
        gps_tag = taglabel.get('GPSInfo')
        if gps_tag is None:
            return None
        gps_info = exif.get(gps_tag)
        if not gps_info:
            return None

        def _convert_to_degrees(value):
            d = float(value[0][0]) / float(value[0][1])
            m = float(value[1][0]) / float(value[1][1])
            s = float(value[2][0]) / float(value[2][1])
            return d + (m / 60.0) + (s / 3600.0)

        lat = lon = None
        lat_ref = gps_info.get(1)
        lat_vals = gps_info.get(2)
        lon_ref = gps_info.get(3)
        lon_vals = gps_info.get(4)

        if lat_ref and lat_vals and lon_ref and lon_vals:
            lat = _convert_to_degrees(lat_vals)
            if lat_ref != 'N':
                lat = -lat
            lon = _convert_to_degrees(lon_vals)
            if lon_ref != 'E':
                lon = -lon
            return (lat, lon)
        return None
    except Exception:
        return None


def compute_basic_soil_metrics(image_bgr: np.ndarray) -> Dict[str, Any]:
    # Convert to HSV for color analysis and to gray for texture
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)

    # Vegetation proxy: proportion of pixels with green hue and sufficient saturation
    h, s, v = cv2.split(hsv)
    green_mask = ((h >= 35) & (h <= 85) & (s >= 60) & (v >= 50))
    vegetation_ratio = float(np.mean(green_mask))  # 0..1

    # Texture proxy: Laplacian variance (higher variance -> more texture/roughness)
    lap = cv2.Laplacian(gray, cv2.CV_64F)
    texture_var = float(lap.var())

    # Brightness and colorfulness
    brightness = float(np.mean(v)) / 255.0
    b, g, r = cv2.split(image_bgr)
    rg = r - g
    yb = 0.5 * (r + g) - b
    colorfulness = float(np.sqrt(rg.var() + yb.var()))

    # Simple degradation signs heuristic
    erosion_signs = []
    if brightness < 0.25 and vegetation_ratio < 0.1:
        erosion_signs.append('bare_dark_soil')
    if texture_var > 250.0 and vegetation_ratio < 0.15:
        erosion_signs.append('high_texture_low_veg')
    if brightness > 0.75 and vegetation_ratio < 0.1:
        erosion_signs.append('bleached_surface')

    # Organic matter proxy based on darker soils (lower brightness) and colorfulness
    organic_matter_score = max(0.0, min(100.0, (1.0 - brightness) * 70.0 + (colorfulness / 50.0) * 30.0))

    # Moisture proxy using saturation and brightness
    moisture_level = 'low'
    if brightness < 0.45 and np.mean(s) > 80:
        moisture_level = 'moderate'
    if brightness < 0.35 and np.mean(s) > 110:
        moisture_level = 'high'

    # Fertility rough guess combining vegetation and organic matter
    fertility = 'low'
    if organic_matter_score > 40 and vegetation_ratio > 0.2:
        fertility = 'moderate'
    if organic_matter_score > 65 and vegetation_ratio > 0.35:
        fertility = 'high'

    # Land Health Index: weighted combination (0-100)
    # cap texture penalty so very noisy images don't dominate
    texture_norm = min(texture_var / 500.0, 1.0)  # 0..1
    lhi = (
        vegetation_ratio * 55.0 +
        (organic_matter_score / 100.0) * 25.0 +
        (1.0 - texture_norm) * 10.0 +
        (1.0 - abs(0.5 - brightness) * 2.0) * 10.0
    )
    lhi = max(0.0, min(100.0, lhi))

    # Degradation level based on Land Health Index
    if lhi >= 70:
        degradation_level = 'Healthy'
    elif lhi >= 40:
        degradation_level = 'Moderate'
    else:
        degradation_level = 'Degraded'

    vegetation_cover_estimate = round(vegetation_ratio * 100)

    return {
        'vegetationCoverEstimate': vegetation_cover_estimate,
        'textureVariance': texture_var,
        'brightness': brightness,
        'colorfulness': colorfulness,
        'degradationSigns': erosion_signs,
        'organicMatterScore': round(float(organic_matter_score), 1),
        'moistureLevel': moisture_level,
        'fertility': fertility,
        'landHealthIndex': round(float(lhi), 1),
        'degradationLevel': degradation_level,
    }


def synthetic_ndvi(lat: float, lon: float) -> float:
    # Deterministic synthetic NDVI based on lat/lon hashing; useful as placeholder
    seed = int((lat + 90) * 1000) ^ int((lon + 180) * 1000)
    rnd = random.Random(seed)
    base = 0.45 + 0.15 * math.sin((lat + lon) * math.pi / 180.0)
    noise = rnd.uniform(-0.07, 0.07)
    return max(-1.0, min(1.0, base + noise))
