import asyncio
import httpx
from typing import Dict, Any, Optional
from app.config import settings
from app.services.fortyguard.mock_data import (
    generate_mock_heatmap_result,
    generate_mock_environmental_result,
    generate_mock_satellite_result,
    generate_mock_streetview_result,
    generate_mock_heat_intelligence_result,
)

class FortyGuardClient:
    """
    FortyGuard REST API Client.
    Manages authentications, async request submissions, status polling, and mock fallbacks.
    """
    def __init__(self):
        self.base_url = settings.FORTYGUARD_BASE_URL.rstrip('/')
        self.api_key = settings.FORTYGUARD_API_KEY
        self.mock_mode = settings.FORTYGUARD_MOCK_MODE or not self.api_key
        self.timeout = 30.0

    def _get_headers(self) -> Dict[str, str]:
        return {
            "api-key": self.api_key,
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

    async def poll_status(self, activity_id: str) -> Dict[str, Any]:
        """Polls /v1/status/{activity_id} until status is Completed or Failed."""
        if self.mock_mode:
            return {"status": "Completed"}

        url = f"{self.base_url}/status/{activity_id}"
        start_time = asyncio.get_event_loop().time()
        
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            while True:
                elapsed = asyncio.get_event_loop().time() - start_time
                if elapsed > settings.FORTYGUARD_MAX_WAIT_SECONDS:
                    raise TimeoutError(f"FortyGuard activity {activity_id} timed out after {elapsed:.1f}s")

                try:
                    resp = await client.get(url, headers=self._get_headers())
                    resp.raise_for_status()
                    data = resp.json()
                    
                    inner_data = data.get("data", {})
                    status = inner_data.get("status")

                    if status == "Completed":
                        return inner_data
                    elif status == "Failed":
                        raise RuntimeError(f"FortyGuard activity {activity_id} failed: {inner_data.get('message', 'Unknown error')}")

                except httpx.HTTPError as e:
                    print(f"Error polling FortyGuard activity {activity_id}: {e}")

                await asyncio.sleep(settings.FORTYGUARD_POLL_INTERVAL)

    async def create_heatmap(self, request_payload: Dict[str, Any]) -> Dict[str, Any]:
        """Submits heatmap request and polls for final GeoJSON result."""
        if self.mock_mode:
            await asyncio.sleep(0.5)  # Simulate network latency
            polygon_aoi = request_payload.get("polygon_aoi", {})
            analytic_type = request_payload.get("analytic_type", "temperature")
            threshold = request_payload.get("threshold", 30.0)
            return generate_mock_heatmap_result(polygon_aoi, analytic_type, threshold)

        url = f"{self.base_url}/heatmap"
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(url, headers=self._get_headers(), json=request_payload)
            resp.raise_for_status()
            res_json = resp.json()
            activity_id = res_json.get("data", {}).get("activity_id")
            
            if not activity_id:
                raise ValueError("No activity_id returned from FortyGuard heatmap endpoint")

            return await self.poll_status(activity_id)

    async def get_environmental_params(self, lat: float, lon: float, date_time: Dict[str, Any]) -> Dict[str, Any]:
        """Retrieves environmental parameters for a specific coordinate."""
        if self.mock_mode:
            await asyncio.sleep(0.3)
            return generate_mock_environmental_result(lat, lon)

        url = f"{self.base_url}/env_params"
        payload = {
            "latitude": lat,
            "longitude": lon,
            "temperature": 32.5,
            "date_time": date_time
        }
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(url, headers=self._get_headers(), json=payload)
            resp.raise_for_status()
            activity_id = resp.json().get("data", {}).get("activity_id")
            return await self.poll_status(activity_id)

    async def get_satellite_segmentation(self, lat: float, lon: float, date_time: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Retrieves satellite image segmentation for a specific coordinate."""
        if self.mock_mode:
            await asyncio.sleep(0.3)
            return generate_mock_satellite_result(lat, lon)

        url = f"{self.base_url}/satellite"
        payload = {
            "sat": {"latitude": lat, "longitude": lon},
            "granularity": 80
        }
        if date_time:
            payload["date_time"] = date_time

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(url, headers=self._get_headers(), json=payload)
            resp.raise_for_status()
            activity_id = resp.json().get("data", {}).get("activity_id")
            return await self.poll_status(activity_id)

    async def get_streetview_segmentation(self, lat: float, lon: float) -> Dict[str, Any]:
        """Retrieves street view segmentation for a specific coordinate."""
        if self.mock_mode:
            await asyncio.sleep(0.3)
            return generate_mock_streetview_result(lat, lon)

        url = f"{self.base_url}/streetview"
        payload = {
            "latitude": lat,
            "longitude": lon,
            "vertical_angle": 10.0,
            "horizontal_angle": 90.0,
            "back_view": False
        }
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(url, headers=self._get_headers(), json=payload)
            resp.raise_for_status()
            activity_id = resp.json().get("data", {}).get("activity_id")
            return await self.poll_status(activity_id)

    async def get_heat_intelligence(self, lat: float, lon: float, date_str: str = "2024-07-15") -> Dict[str, Any]:
        """Submits deep Heat Intelligence report request."""
        if self.mock_mode:
            await asyncio.sleep(0.4)
            return generate_mock_heat_intelligence_result(lat, lon)

        url = f"{self.base_url}/heat_intelligence"
        payload = {
            "latitude": lat,
            "longitude": lon,
            "temperature": 32.5,
            "date": date_str,
            "analysis": ["environmental", "geographic", "urban"]
        }
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(url, headers=self._get_headers(), json=payload)
            resp.raise_for_status()
            activity_id = resp.json().get("data", {}).get("activity_id")
            return await self.poll_status(activity_id)

fortyguard_client = FortyGuardClient()
