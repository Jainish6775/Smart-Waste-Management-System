"""
NIRVANA AI Service
Waste Detection (YOLO) + Hotspot Prediction (XGBoost)
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import waste_detection, hotspot_prediction, health

app = FastAPI(
    title="NIRVANA AI Service",
    description="Waste detection and hotspot prediction for smart waste management",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["Health"])
app.include_router(waste_detection.router, prefix="/detect", tags=["Waste Detection"])
app.include_router(hotspot_prediction.router, prefix="/predict-hotspots", tags=["Hotspot Prediction"])


@app.get("/")
async def root():
    return {
        "service": "NIRVANA AI Service",
        "version": "0.1.0",
        "status": "running",
        "mode": "DEMO_MODEL",
    }
