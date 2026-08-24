import asyncio
from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import Dict, Any, Optional
from pydantic import BaseModel
from app.config import settings
from app.schemas.analysis import (
    CreateAnalysisRequest,
    AnalysisJobStatus,
    EnvironmentalRequest,
    SatelliteRequest,
    StreetViewRequest,
    HeatIntelligenceRequest
)
from app.services.gis.subdivision import subdivide_polygon, calculate_polygon_area_sq_mi
from app.services.fortyguard.client import fortyguard_client
from app.services.risk.vulnerability_engine import calculate_heat_vulnerability_score
from app.services.simulation.simulator import simulate_intervention_scenario
from app.services.reports.generator import generate_government_zone_report
from app.models.job import AnalysisJob, JOBS_STORE

router = APIRouter(prefix="/api/analysis", tags=["Analysis"])

class ScenarioRequest(BaseModel):
    indicators: Dict[str, Any]
    tree_increase_pct: float = 0.0
    cooling_centers_added: int = 0
    water_stations_added: int = 0
    heat_alerts_enabled: bool = False

class ReportRequest(BaseModel):
    zone_name: str = "Zone 17"
    heat_data: Optional[Dict[str, Any]] = {}
    env_data: Optional[Dict[str, Any]] = {}
    sat_data: Optional[Dict[str, Any]] = {}
    risk_info: Optional[Dict[str, Any]] = {}
    ai_explanation: Optional[Dict[str, Any]] = {}
    action_plan: Optional[Dict[str, Any]] = {}
    scenario_res: Optional[Dict[str, Any]] = {}

@router.post("/create", response_model=AnalysisJobStatus)
async def create_analysis(req: CreateAnalysisRequest, background_tasks: BackgroundTasks):
    polygon_aoi = req.polygon_aoi
    total_area_sq_mi = calculate_polygon_area_sq_mi(polygon_aoi)

    tiles = subdivide_polygon(
        polygon_aoi,
        max_area_sq_mi=settings.FORTYGUARD_MAX_AREA_SQ_MI,
        target_tile_sq_mi=8.5
    )

    if not tiles:
        raise HTTPException(status_code=400, detail="Invalid polygon geometry provided.")

    request_params = req.model_dump()
    job = AnalysisJob(original_polygon=polygon_aoi, tiles=tiles, request_params=request_params)
    JOBS_STORE[job.job_id] = job

    asyncio.create_task(job.execute_subdivided_analysis())

    return AnalysisJobStatus(**job.to_dict())

@router.get("/{job_id}", response_model=AnalysisJobStatus)
async def get_job_status(job_id: str):
    job = JOBS_STORE.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return AnalysisJobStatus(**job.to_dict())

@router.get("/{job_id}/results")
async def get_job_results(job_id: str):
    job = JOBS_STORE.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "job_id": job.job_id,
        "status": job.status,
        "merged_geojson": job.merged_geojson,
        "summary_stats": job.summary_stats,
        "tiles": job.tiles
    }

@router.post("/scenario")
async def run_scenario_simulation(req: ScenarioRequest):
    return simulate_intervention_scenario(
        current_indicators=req.indicators,
        tree_increase_pct=req.tree_increase_pct,
        cooling_centers_added=req.cooling_centers_added,
        water_stations_added=req.water_stations_added,
        heat_alerts_enabled=req.heat_alerts_enabled
    )

@router.post("/report")
async def build_zone_report(req: ReportRequest):
    return generate_government_zone_report(
        zone_name=req.zone_name,
        heat_data=req.heat_data,
        env_data=req.env_data,
        sat_data=req.sat_data,
        risk_info=req.risk_info,
        ai_explanation=req.ai_explanation,
        action_plan=req.action_plan,
        scenario_res=req.scenario_res
    )

@router.post("/environmental")
async def get_environmental_parameters(req: EnvironmentalRequest):
    date_time_dict = req.date_time.model_dump() if req.date_time else {"start_date": "2024-07-15", "start_time": "14:00", "filter_type": 1}
    res = await fortyguard_client.get_environmental_params(req.latitude, req.longitude, date_time_dict)
    return res

@router.post("/satellite")
async def get_satellite_analysis(req: SatelliteRequest):
    date_time_dict = req.date_time.model_dump() if req.date_time else None
    res = await fortyguard_client.get_satellite_segmentation(req.latitude, req.longitude, date_time_dict)
    return res

@router.post("/streetview")
async def get_streetview_analysis(req: StreetViewRequest):
    res = await fortyguard_client.get_streetview_segmentation(req.latitude, req.longitude)
    return res

@router.post("/heat_intelligence")
async def get_heat_intelligence_report(req: HeatIntelligenceRequest):
    res = await fortyguard_client.get_heat_intelligence(req.latitude, req.longitude, req.date)
    return res
