from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "optimization-service",
        "solver": "DEMO_DISTANCE_MATRIX",
    }
