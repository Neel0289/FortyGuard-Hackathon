import uuid
import math
import base64

# Generate 1x1 transparent PNG Base64 for valid image placeholders
DUMMY_PNG_BASE64 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)

# Realistic SVG satellite mock converted to base64 data url / raw string
SATELLITE_MOCK_IMAGE_BASE64 = DUMMY_PNG_BASE64
STREETVIEW_MOCK_IMAGE_BASE64 = DUMMY_PNG_BASE64

def generate_mock_heatmap_result(polygon_aoi: dict, analytic_type: str = "temperature", threshold: float = 30.0) -> dict:
    """Generates realistic GeoJSON heatmap grid cells bounded within polygon_aoi."""
    coords = []
    try:
        if polygon_aoi.get("type") == "FeatureCollection":
            geom = polygon_aoi["features"][0]["geometry"]
        elif polygon_aoi.get("type") == "Feature":
            geom = polygon_aoi["geometry"]
        else:
            geom = polygon_aoi
        
        coords = geom["coordinates"][0]
    except Exception:
        coords = [[-115.16, 36.15], [-115.12, 36.15], [-115.12, 36.18], [-115.16, 36.18], [-115.16, 36.15]]

    lons = [c[0] for c in coords]
    lats = [c[1] for c in coords]
    min_lon, max_lon = min(lons), max(lons)
    min_lat, max_lat = min(lats), max(lats)

    cols = 8
    rows = 8
    step_lon = (max_lon - min_lon) / cols
    step_lat = (max_lat - min_lat) / rows

    features = []
    temps = []
    
    cell_id = 0
    for r in range(rows):
        for c in range(cols):
            c_min_lon = min_lon + c * step_lon
            c_max_lon = min_lon + (c + 1) * step_lon
            c_min_lat = min_lat + r * step_lat
            c_max_lat = min_lat + (r + 1) * step_lat

            # Heat gradient simulation with urban hotspot core
            center_dist = math.sqrt((c - cols/2)**2 + (r - rows/2)**2)
            base_temp = 38.5 - (center_dist * 0.8) + (math.sin(r * c) * 1.5)
            temp = round(max(28.0, min(45.0, base_temp)), 1)
            temps.append(temp)

            persistence_hr = round(max(0.5, (temp - 30.0) * 0.6), 1)
            exceedance_hr = round(max(1.0, (temp - threshold) * 0.8 if temp > threshold else 0.0), 1)
            time_of_peak = int(13 + (c % 4))  # 1pm - 4pm peak

            val = temp
            if analytic_type == "persistence":
                val = persistence_hr
            elif analytic_type == "exceedance":
                val = exceedance_hr
            elif analytic_type == "time_of_measure":
                val = time_of_peak

            features.append({
                "type": "Feature",
                "properties": {
                    "id": f"cell_{cell_id}",
                    "temperature": temp,
                    "tcm": temp,
                    "persistence_hours": persistence_hr,
                    "exceedance_hours": exceedance_hr,
                    "peak_hour": time_of_peak,
                    "value": val,
                    "heat_stress": "Critical" if temp > 39 else ("High" if temp > 35 else ("Moderate" if temp > 31 else "Low"))
                },
                "geometry": {
                    "type": "Polygon",
                    "coordinates": [[
                        [c_min_lon, c_min_lat],
                        [c_max_lon, c_min_lat],
                        [c_max_lon, c_max_lat],
                        [c_min_lon, c_max_lat],
                        [c_min_lon, c_min_lat]
                    ]]
                }
            })
            cell_id += 1

    stats = {
        "min_temp": min(temps),
        "max_temp": max(temps),
        "mean_temp": round(sum(temps) / len(temps), 1),
        "p90_temp": round(sorted(temps)[int(len(temps) * 0.9)], 1),
        "critical_cells": len([t for t in temps if t > 38.0])
    }

    return {
        "activity_id": str(uuid.uuid4()),
        "status": "Completed",
        "result": {
            "map_data": {
                "type": "FeatureCollection",
                "features": features
            },
            "stats_data": stats
        }
    }

def generate_mock_environmental_result(lat: float, lon: float, temp: float = 38.4) -> dict:
    heat_index = round(temp + (temp * 0.12), 1)
    apparent_temp = round(temp + 3.8, 1)
    rh = 58.0
    wet_bulb = round(temp * 0.72, 1)
    aqi = 118.0

    return {
        "activity_id": str(uuid.uuid4()),
        "status": "Completed",
        "result": {
            "metadata": {
                "timezone": "America/Los_Angeles",
                "timezone_offset_hours": "-05:00",
                "time_range": {
                    "start": "2024-07-15T14:00:00-05:00",
                    "end": "2024-07-15T15:00:00-05:00",
                    "interval": "1h",
                    "count": 1
                },
                "timestamps": ["2024-07-15T14:00:00-05:00"]
            },
            "locations": [
                {
                    "lat": lat,
                    "lon": lon,
                    "elevation": 182.0,
                    "temperature": temp,
                    "parameters": {
                        "heat_index_celsius": [heat_index],
                        "apparent_temperature_celsius": [apparent_temp],
                        "relative_humidity_percent": [rh],
                        "precipitation_mm": [0.0],
                        "cloud_cover_octas": [1.5],
                        "wet_bulb_temperature_celsius": [wet_bulb],
                        "air_quality:idx": [aqi],
                        "air_quality_pm2p5:idx": [34.5],
                        "air_quality_pm10:idx": [52.1],
                        "air_quality_no2:idx": [19.8],
                        "aqi_us_co": [7.9],
                        "air_quality_o3:idx": [48.2],
                        "air_quality_so2:idx": [3.8],
                        "methane_ppb": [1865.0],
                        "co2_ppm": [421.4]
                    },
                    "solar_irradiance": {
                        "clear_sky": {
                            "ghi": 910.0,
                            "dni": 945.0,
                            "dhi": 105.0
                        },
                        "description": "High solar irradiance driving urban thermal absorption."
                    }
                }
            ]
        }
    }

def generate_mock_satellite_result(lat: float, lon: float) -> dict:
    return {
        "activity_id": str(uuid.uuid4()),
        "status": "Completed",
        "result": {
            "coordinates": {
                "latitude": str(lat),
                "longitude": str(lon)
            },
            "orignal_image": [SATELLITE_MOCK_IMAGE_BASE64],
            "image_year": 2024,
            "segmentation": {
                "image_dimensions": {
                    "height": 350,
                    "width": 350
                },
                "mode": "sat",
                "processing_time_seconds": 0.24,
                "request_id": str(uuid.uuid4())[:8],
                "segments": {
                    "Building": 34.2,
                    "Tree": 5.1,
                    "Ground / Asphalt": 38.6,
                    "Low Vegetation": 11.4,
                    "Water": 1.2,
                    "Others": 9.5
                },
                "image_legend": {
                    "Building": "#dc2626",
                    "Tree": "#16a34a",
                    "Ground / Asphalt": "#475569",
                    "Low Vegetation": "#84cc16",
                    "Water": "#0284c7",
                    "Others": "#9333ea"
                },
                "image_content": SATELLITE_MOCK_IMAGE_BASE64
            }
        }
    }

def generate_mock_streetview_result(lat: float, lon: float) -> dict:
    return {
        "activity_id": str(uuid.uuid4()),
        "status": "Completed",
        "result": {
            "coordinates": {
                "latitude": str(lat),
                "longitude": str(lon)
            },
            "front": {
                "original_image": STREETVIEW_MOCK_IMAGE_BASE64,
                "segmented_image": STREETVIEW_MOCK_IMAGE_BASE64,
                "segments": {
                    "Building Facade": 41.5,
                    "Road / Pavement": 39.2,
                    "Vegetation / Canopy": 6.8,
                    "Sky": 10.5,
                    "Vehicles": 2.0
                },
                "image_legend": {
                    "Building Facade": "#ef4444",
                    "Road / Pavement": "#64748b",
                    "Vegetation / Canopy": "#22c55e",
                    "Sky": "#38bdf8",
                    "Vehicles": "#eab308"
                },
                "image_date": "2024-07-15"
            }
        }
    }

def generate_mock_heat_intelligence_result(lat: float, lon: float) -> dict:
    return {
        "activity_id": str(uuid.uuid4()),
        "status": "Completed",
        "result": {
            "download_link": "https://api.fortyguard.com/v1/reports/sample_heat_intelligence.pdf",
            "report_summary": "Comprehensive Heat Intelligence Report for target coordinate. Indicates 3.8°C thermal anomaly above regional baseline."
        }
    }
