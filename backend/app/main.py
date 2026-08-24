from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.routes import analysis, ai, health

app = FastAPI(
    title="CivicHeat AI — API",
    description="AI-Powered Climate Resilience Command Center Backend powered by FortyGuard",
    version="1.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(analysis.router)
app.include_router(ai.router)
app.include_router(health.router)

@app.get("/")
async def root():
    return {
        "message": "CivicHeat AI Engine Running",
        "docs": "/docs",
        "mock_mode": settings.FORTYGUARD_MOCK_MODE
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
