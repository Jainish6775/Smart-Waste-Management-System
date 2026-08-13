"""
Route Optimization API
Solves the Vehicle Routing Problem using Google OR-Tools.
Phase 1: Returns demo route. Phase 9: Integrates OR-Tools VRP solver.
"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()


class Location(BaseModel):
    longitude: float
    latitude: float
    address: Optional[str] = None


class IncidentStop(BaseModel):
    incident_id: str
    location: Location
    priority_score: int = 50


class OptimizeRequest(BaseModel):
    vehicle_id: str
    depot: Location
    incidents: List[IncidentStop]
    vehicle_capacity: int = 5000


@router.post("")
async def optimize_route(request: OptimizeRequest):
    """
    Optimize collection route for a vehicle.
    DEMO MODE: Returns stops in priority order (not true VRP optimization).
    Phase 9 will use Google OR-Tools for real VRP solving.
    """
    # Demo: sort by priority score descending
    sorted_incidents = sorted(
        request.incidents,
        key=lambda x: x.priority_score,
        reverse=True,
    )

    stops = []
    for i, incident in enumerate(sorted_incidents):
        stops.append({
            "sequence": i + 1,
            "incidentId": incident.incident_id,
            "location": {
                "longitude": incident.location.longitude,
                "latitude": incident.location.latitude,
            },
            "address": incident.location.address or f"Stop {i + 1}",
            "priorityScore": incident.priority_score,
            "status": "PENDING",
        })

    return {
        "vehicleId": request.vehicle_id,
        "stops": stops,
        "totalDistanceKm": round(len(stops) * 3.2, 1),  # Demo estimate
        "estimatedDurationMinutes": len(stops) * 12,  # Demo estimate
        "optimizationMethod": "DEMO_PRIORITY_SORT",
        "isDemo": True,
        "note": "Demo route — priority-sorted, not VRP-optimized. Phase 9 uses OR-Tools.",
    }


@router.post("/reoptimize")
async def reoptimize_route(request: OptimizeRequest):
    """
    Re-optimize an existing route with a new critical incident.
    Phase 10 implementation.
    """
    result = await optimize_route(request)
    result["isReoptimized"] = True
    result["reoptimizationReason"] = "New critical incident added"
    return result
