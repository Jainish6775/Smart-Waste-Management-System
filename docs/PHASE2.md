# 🌿 NIRVANA — Phase 2 Master Plan & System Document

> **Team**: INNOVIX | **Smart India Hackathon 2026**
> *"Predict Waste. Prioritize Action. Optimize Collection."*

---

## 1. Executive Summary & Existing Infrastructure (Phase 1 Baseline)

In Phase 1, the **INNOVIX** team established the architecture, visual design system, and multi-service scaffolding for NIRVANA.

### Baseline Capabilities (Completed in Phase 1):
- **Architecture**: Microservice-ready architecture featuring Spring Boot 4 backend, Vite + React + TypeScript frontend, Python FastAPI AI service, Python FastAPI Optimization service, and MongoDB 8.3.
- **Role Architecture**: 3 core user roles — `CITIZEN`, `ADMIN`, `DRIVER`.
- **Frontend Design System**: Modern dark-slate aesthetic with Outfit/Inter typography, glassmorphic panels, responsive layouts (`PublicLayout`, `CitizenLayout`, `AdminLayout`, `DriverLayout`), and stubs for all 25+ routes.
- **Database Layer**: MongoDB running locally on port 27017 with 26 indexes (including 5 `2dsphere` geospatial indexes) created, and seed script for 4 initial users, 5 zones, 5 vehicles, and system settings.
- **Security & Auth**: Spring Security configuration with BCrypt password hashing and JWT token issuance (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`).

---

## 2. Phase 2 Transformation Objectives

Phase 2 connects all microservices, building the end-to-end predictive waste collection engine:

```
CITIZEN REPORTING
       ↓
IMAGE PROCESSING & FILE STORAGE
       ↓
AI WASTE DETECTION (YOLO / Demo Mode)
       ↓
SEVERITY ESTIMATION & EXPLAINABLE PRIORITY ENGINE
       ↓
GEOSPATIAL DUPLICATE CLUSTERING (2dsphere)
       ↓
PREDICTIVE HOTSPOT INTELLIGENCE (XGBoost)
       ↓
VEHICLE CAPACITY & FLEET MANAGEMENT
       ↓
GOOGLE OR-TOOLS ROUTE OPTIMIZATION (VRP)
       ↓
DYNAMIC ROUTE RE-OPTIMIZATION FOR CRITICAL INCIDENTS
       ↓
SIMULATED GPS TRACKING & FIELD DRIVER PORTAL
       ↓
BEFORE / AFTER RESOLUTION EVIDENCE VERIFICATION
       ↓
REAL-TIME NOTIFICATIONS & AGGREGATION ANALYTICS
```

---

## 3. Technology Stack & Zero-Cost Compliance

NIRVANA operates with **₹0 mandatory API dependency**:

| Layer | Technology | Cost / Model |
|-------|-----------|--------------|
| **Frontend** | React 19 + TypeScript + Vite + Tailwind CSS v4 | Open Source |
| **Maps & GIS** | Leaflet + OpenStreetMap Tile Provider | Free / Open Source |
| **Backend Gateway** | Spring Boot 4 + Spring Security + JWT | Open Source |
| **Database** | MongoDB Community Edition / Atlas Free Tier | Free |
| **AI Computer Vision** | Python FastAPI + PyTorch + Local YOLO | Open Source |
| **Hotspot Prediction** | Python FastAPI + XGBoost + Scikit-learn | Open Source |
| **Route Optimization** | Python FastAPI + Google OR-Tools VRP Solver | Free / Open Source |
| **Real-time Push** | WebSocket / Server-Sent Events | Native |

---

## 4. Database Schema Expansion (10 Collections)

### Primary Collections:
1. `users` — User profiles, roles, BCrypt password hashes
2. `incidents` — Core incident records (location GeoJSON, AI analysis, priority breakdown, status lifecycle, cluster ID, assigned vehicle/driver, resolution evidence)
3. `vehicles` — Fleet details, capacity (kg), current load, status, location
4. `routes` — Optimized routes, stop sequence, ETA, re-optimization history
5. `hotspots` — XGBoost predictive risk scores & forecast windows
6. `ai_predictions` — Image detection audit records & bounding boxes
7. `notifications` — In-app alerts for citizens, admins, drivers
8. `audit_logs` — System action tracking
9. `wards` — Ward boundaries and importance rankings
10. `analytics` — Cached aggregation metrics

---

## 5. 12-Milestone Phased Execution Plan

- [x] **Milestone 1**: Database & Incident Schema Integration (`Incident.java` & Mongo Repositories)
- [ ] **Milestone 2**: Citizen Reporting API & File Storage (`/api/incidents`)
- [ ] **Milestone 3**: AI Service Connection (`POST /ai/analyze` with YOLO/Demo provider)
- [ ] **Milestone 4**: Explainable Priority Engine & 2dsphere Duplicate Clustering
- [ ] **Milestone 5**: Hotspot Intelligence Engine (XGBoost)
- [ ] **Milestone 6**: Fleet & Capacity Management (`/api/vehicles`)
- [ ] **Milestone 7**: Google OR-Tools VRP Route Solver Integration (`/api/routes/optimize`)
- [ ] **Milestone 8**: Dynamic Route Re-routing for Critical Incidents
- [ ] **Milestone 9**: Before/After Resolution Verification Workflow
- [ ] **Milestone 10**: Real-Time WebSocket Notifications & Analytics Dashboard
- [ ] **Milestone 11**: Demo Control Center (Simulate GPS, Simulate Critical Incident, Reset Demo Data)
- [ ] **Milestone 12**: Complete SIH Demonstration Verification & Final Polish

---

## 6. End-to-End SIH Demo Flow

1. Citizen submits waste image & GPS location at `/citizen/report`.
2. AI analyzes image: identifies waste type, confidence score, severity, and overflow percentage.
3. System calculates explainable Priority Score (0–100) with full breakdown.
4. System checks 300m geospatial radius: clusters duplicate reports into single incident `INC-XXXX`.
5. Incident appears live on Admin Command Dashboard map.
6. Admin views XGBoost predicted hotspots (12h forecast).
7. Admin clicks **Optimize Route** — OR-Tools assigns vehicle `T101` and calculates stop sequence.
8. Driver receives route on Driver Portal `/driver/route`.
9. Simulated GPS moves vehicle toward stop.
10. New Critical Incident (`Priority 96`) reported during route.
11. System automatically re-optimizes route, inserting critical stop into active sequence.
12. Driver arrives, uploads Before Image, starts collection, uploads After Image.
13. System verifies clearing & Admin approves.
14. Citizen receives notification: **VERIFIED RESOLVED**.
15. Analytics dashboards update live.
