from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class ExplainHotspotRequest(BaseModel):
    zone_id: Optional[str] = "Zone 1"
    center: Dict[str, float]  # lat, lon
    temperature: float
    persistence_hours: Optional[float] = 0.0
    heat_index: Optional[float] = 0.0
    humidity: Optional[float] = 0.0
    vegetation_coverage_pct: Optional[float] = 0.0
    building_coverage_pct: Optional[float] = 0.0
    ground_coverage_pct: Optional[float] = 0.0
    air_quality_index: Optional[float] = 0.0
    risk_score: float

class ExplainHotspotResponse(BaseModel):
    summary: str
    risk_level: str  # Low, Moderate, High, Critical
    primary_factors: List[str]
    physical_drivers: List[str]
    vulnerable_reasons: List[str]
    confidence: str
    evidence: Dict[str, Any]

class InterventionsRequest(BaseModel):
    job_id: str
    selected_zone_id: Optional[str] = None
    zones_summary: List[Dict[str, Any]]

class InterventionsResponse(BaseModel):
    immediate: List[Dict[str, str]]
    short_term: List[Dict[str, str]]
    long_term: List[Dict[str, str]]
    estimated_impact: str
    key_policy_actions: List[str]

class RankZonesRequest(BaseModel):
    job_id: str
    limit: int = 3
    zones_data: List[Dict[str, Any]]

class ZoneRankItem(BaseModel):
    rank: int
    zone_id: str
    score: float
    risk_level: str
    primary_reason: str
    recommended_action: str

class RankZonesResponse(BaseModel):
    rankings: List[ZoneRankItem]
    strategic_explanation: str

class CopilotMessage(BaseModel):
    role: str  # user or assistant
    content: str

class CopilotChatRequest(BaseModel):
    query: str
    conversation_history: Optional[List[CopilotMessage]] = []
    job_id: Optional[str] = None
    selected_zone_id: Optional[str] = None
    zones_context: Optional[List[Dict[str, Any]]] = None

class CopilotChatResponse(BaseModel):
    answer: str
    highlighted_zone_ids: List[str] = []
    suggested_followups: List[str] = []
