import time
from fastapi import APIRouter
from app.models.schemas import HealthStatus

router = APIRouter()

start_time = time.time()


@router.get("/health", response_model=HealthStatus)
async def health_check():
    """Health check endpoint."""
    uptime = int(time.time() - start_time)
    
    return HealthStatus(
        status="healthy",
        version="1.0.0",
        uptime_seconds=uptime,
        services={
            "database": True,
            "deepseek": True,
            "openpose": True
        }
    )
