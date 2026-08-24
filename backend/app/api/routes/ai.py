from fastapi import APIRouter, HTTPException
from app.schemas.ai import (
    ExplainHotspotRequest,
    ExplainHotspotResponse,
    InterventionsRequest,
    InterventionsResponse,
    RankZonesRequest,
    RankZonesResponse,
    CopilotChatRequest,
    CopilotChatResponse
)
from app.services.ai.client import ai_service

router = APIRouter(prefix="/api/ai", tags=["AI Decision Intelligence"])

@router.post("/explain", response_model=ExplainHotspotResponse)
async def explain_hotspot(req: ExplainHotspotRequest):
    """Generates explainable factors and physical drivers for a specific heat hotspot."""
    return await ai_service.explain_hotspot(req)

@router.post("/recommend", response_model=InterventionsResponse)
async def recommend_interventions(req: InterventionsRequest):
    """Generates immediate, short-term, and long-term public sector climate resilience interventions."""
    return await ai_service.recommend_interventions(req)

@router.post("/rank", response_model=RankZonesResponse)
async def rank_zones(req: RankZonesRequest):
    """Prioritizes intervention zones based on risk, persistence, and land cover vulnerability."""
    return await ai_service.rank_zones(req)

@router.post("/chat", response_model=CopilotChatResponse)
async def copilot_chat(req: CopilotChatRequest):
    """Interactive AI Climate Copilot linked to map selection context."""
    return await ai_service.copilot_chat(req)
