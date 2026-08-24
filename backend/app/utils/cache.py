import hashlib
import json
import os
from typing import Optional, Dict, Any

CACHE_FILE = "data_cache.json"

class CacheManager:
    """Deterministic SHA256 request hash cache to avoid duplicate FortyGuard API credit usage."""
    def __init__(self):
        self.cache: Dict[str, Any] = {}
        self._load()

    def _load(self):
        if os.path.exists(CACHE_FILE):
            try:
                with open(CACHE_FILE, "r", encoding="utf-8") as f:
                    self.cache = json.load(f)
            except Exception:
                self.cache = {}

    def _save(self):
        try:
            with open(CACHE_FILE, "w", encoding="utf-8") as f:
                json.dump(self.cache, f)
        except Exception:
            pass

    def _make_key(self, endpoint: str, payload: Dict[str, Any]) -> str:
        raw = f"{endpoint}:{json.dumps(payload, sort_keys=True)}"
        return hashlib.sha256(raw.encode('utf-8')).hexdigest()

    def get(self, endpoint: str, payload: Dict[str, Any]) -> Optional[Any]:
        key = self._make_key(endpoint, payload)
        return self.cache.get(key)

    def set(self, endpoint: str, payload: Dict[str, Any], data: Any):
        key = self._make_key(endpoint, payload)
        self.cache[key] = data
        self._save()

cache_manager = CacheManager()
