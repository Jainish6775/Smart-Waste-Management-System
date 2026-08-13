# NIRVANA — System Architecture

> Full architecture documentation — expanded during Phase 1 execution.
> See `implementation_plan.md` for the comprehensive system design.

## Service Topology

| Service | Technology | Port | Purpose |
|---------|-----------|------|---------|
| Frontend | React + TypeScript + Vite + Tailwind | 5173 | Single responsive web app |
| Backend | Java / Spring Boot 4 + Spring Security | 8080 | REST API, Auth, Business Logic |
| AI Service | Python / FastAPI + YOLO + XGBoost | 8001 | Waste detection, hotspot prediction |
| Optimization | Python / FastAPI + OR-Tools | 8002 | VRP route optimization |
| Database | MongoDB | 27017 | GeoJSON + 2dsphere |
