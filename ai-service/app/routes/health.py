from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "ai-service",
        "models": {
            "waste_detector": "DEMO_MODEL",
            "hotspot_predictor": "DEMO_MODEL",
        },
    }
