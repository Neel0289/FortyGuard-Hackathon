from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class DateTimeFilter(BaseModel):
    start_date: str = Field(..., example="2024-07-15")
    start_time: Optional[str] = Field(None, example="14:00")
    end_time: Optional[str] = Field(None, example="17:00")
    end_date: Optional[str] = Field(None, example="2024-07-31")
    filter_type: int = Field(1, description="1: Single Hour, 2: Range of Hours, 3: Single Day, 4: Date Range")

class HeatmapRequest(BaseModel):
    polygon_aoi: Dict[str, Any]
    date_time: DateTimeFilter
    granularity: int = Field(100, description="Granularity 60, 80, or 100")
    analytic_type: Optional[str] = Field(None, description="temperature, exceedance, persistence, time_of_measure")
    threshold: Optional[float] = Field(None, description="Threshold for exceedance or persistence (e.g. 30.0)")
    direction: Optional[str] = Field(None, description="above or below")

class EnvironmentalRequest(BaseModel):
    latitude: float
    longitude: float
    temperature: Optional[float] = 32.5
    date_time: DateTimeFilter

class SatelliteRequest(BaseModel):
    latitude: float
    longitude: float
    date_time: Optional[DateTimeFilter] = None
    granularity: int = 80

class StreetViewRequest(BaseModel):
    latitude: float
    longitude: float
    vertical_angle: float = 10.0
    horizontal_angle: float = 90.0
    back_view: bool = False

class HeatIntelligenceRequest(BaseModel):
    latitude: float
    longitude: float
    temperature: Optional[float] = 32.5
    date: str = "2024-07-15"
    analysis: List[str] = ["environmental", "geographic", "urban"]

class CreateAnalysisRequest(BaseModel):
    polygon_aoi: Dict[str, Any]
    date_time: DateTimeFilter
    granularity: int = 100
    analytic_type: Optional[str] = "temperature"
    threshold: Optional[float] = 30.0
    direction: Optional[str] = "above"
    name: Optional[str] = "Zone Analysis"

class AnalysisJobStatus(BaseModel):
    job_id: str
    status: str  # queued, processing, completed, partial, failed
    total_tiles: int
    completed_tiles: int
    failed_tiles: int
    total_area_sq_mi: float
    tiles_status: List[Dict[str, Any]]
    created_at: str
    message: str
