from datetime import datetime, timezone
from fastapi import APIRouter
from sqlalchemy import text
from app.db.database import engine
from app.core.config import settings

router = APIRouter(prefix="/api/v1/health", tags=["health"])


@router.get("/live")
def live():
    return {"status": "ok", "timestamp": datetime.now(timezone.utc)}


@router.get("/ready")
def ready():
    checks = {"database": "unavailable", "redis": "unavailable"}
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        checks["database"] = "ok"
    except Exception:
        pass
    try:
        import redis
        redis.Redis.from_url(settings.redis_url, socket_connect_timeout=1).ping()
        checks["redis"] = "ok"
    except Exception:
        pass
    return {"status": "ok" if all(v == "ok" for v in checks.values()) else "degraded", "checks": checks}
