"""
Hotspot Prediction API Route
Takes zone/location data and returns waste accumulation risk predictions.
Phase 1: Returns demo predictions. Phase 7: Integrates real XGBoost model.
"""
import random
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class HotspotRequest(BaseModel):
    zone_id: Optional[str] = None
    longitude: Optional[float] = None
    latitude: Optional[float] = None


@router.post("")
async def predict_hotspots(request: HotspotRequest = None):
    """
    Predict waste hotspot risk for zones.
    DEMO MODE: Returns simulated predictions.
    """
    # Demo predictions for Ahmedabad zones
    demo_predictions = [
        {
            "zoneId": "zone_market_road",
            "zoneName": "Market Road",
            "riskScore": 91,
            "probability": 0.91,
            "forecastWindow": "12_HOURS",
            "features": {
                "historicalComplaints": 82,
                "recentOverflow": 76,
                "collectionDelay": 70,
                "complaintDensity": 89,
            },
        },
        {
            "zoneId": "zone_ward_7",
            "zoneName": "Ward 7",
            "riskScore": 78,
            "probability": 0.78,
            "forecastWindow": "12_HOURS",
            "features": {
                "historicalComplaints": 65,
                "recentOverflow": 72,
                "collectionDelay": 58,
                "complaintDensity": 71,
            },
        },
        {
            "zoneId": "zone_station_road",
            "zoneName": "Station Road",
            "riskScore": 84,
            "probability": 0.84,
            "forecastWindow": "12_HOURS",
            "features": {
                "historicalComplaints": 74,
                "recentOverflow": 80,
                "collectionDelay": 62,
                "complaintDensity": 85,
            },
        },
    ]

    return {
        "predictions": demo_predictions,
        "model": "xgboost",
        "modelVersion": "demo-v1",
        "isDemo": True,
        "note": "PROTOTYPE PREDICTION — Demo data for hackathon demonstration",
    }
