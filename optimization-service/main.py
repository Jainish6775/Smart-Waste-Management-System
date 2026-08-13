"""
NIRVANA Optimization Service
Route Optimization using Google OR-Tools
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import optimize, health

app = FastAPI(
    title="NIRVANA Optimization Service",
    description="Vehicle route optimization for smart waste collection",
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
app.include_router(optimize.router, prefix="/optimize", tags=["Route Optimization"])


@app.get("/")
async def root():
    return {
        "service": "NIRVANA Optimization Service",
        "version": "0.1.0",
        "status": "running",
        "mode": "DEMO_DISTANCE_MATRIX",
    }
