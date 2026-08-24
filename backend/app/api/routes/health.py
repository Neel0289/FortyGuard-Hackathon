from fastapi import APIRouter
from app.config import settings

router = APIRouter(tags=["Health"])

@router.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "app_name": "CivicHeat AI Backend",
        "mock_mode": settings.FORTYGUARD_MOCK_MODE,
        "max_area_sq_mi": settings.FORTYGUARD_MAX_AREA_SQ_MI,
        "max_concurrency": settings.FORTYGUARD_MAX_CONCURRENCY
    }
