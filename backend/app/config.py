import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    FORTYGUARD_API_KEY: str = ""
    FORTYGUARD_MAX_AREA_SQ_MI: float = 10.0
    FORTYGUARD_MAX_CONCURRENCY: int = 4
    FORTYGUARD_POLL_INTERVAL: int = 3
    FORTYGUARD_MAX_WAIT_SECONDS: int = 180
    FORTYGUARD_MOCK_MODE: bool = False
    FORTYGUARD_BASE_URL: str = "https://api.fortyguard.com/v1"
    
    AI_API_KEY: str = ""
    AI_MODEL: str = "gemini-2.5-flash"
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

# Force mock mode if no FortyGuard key is provided
if not settings.FORTYGUARD_API_KEY and not settings.FORTYGUARD_MOCK_MODE:
    settings.FORTYGUARD_MOCK_MODE = True
