# 🌿 NIRVANA

**Smart Waste Management & Predictive Collection Platform**

> *"Predict Waste. Prioritize Action. Optimize Collection."*

Built for **Smart India Hackathon** — transforming reactive waste management into predictive, intelligent waste management.

---

## 🏗️ Architecture

| Service | Technology | Port |
|---------|-----------|------|
| **Frontend** | React + TypeScript + Vite + Tailwind CSS | 5173 |
| **Backend** | Java / Spring Boot 3 + Spring Security + JWT | 8080 |
| **AI Service** | Python / FastAPI + YOLO + XGBoost | 8001 |
| **Optimization** | Python / FastAPI + Google OR-Tools | 8002 |
| **Database** | MongoDB (GeoJSON + 2dsphere) | 27017 |

## 🔑 Key Innovations

1. **Predictive Waste Hotspot Intelligence** — XGBoost ML model predicts waste accumulation before it becomes critical
2. **AI Waste Image Detection** — YOLO-based computer vision identifies waste types and severity
3. **Duplicate Incident Clustering** — Geospatial + image similarity merges duplicate citizen reports
4. **Explainable Priority Scoring** — Transparent, weighted priority engine with configurable parameters
5. **Dynamic Vehicle Route Optimization** — OR-Tools VRP solver with real-time re-optimization for critical incidents
6. **Evidence-Based Resolution Verification** — Before/after image comparison verifies waste collection

## 🚀 Quick Start

### Prerequisites

- Java 21+
- Node.js 18+
- Python 3.10+
- MongoDB 7+

### 1. Clone & Configure

```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 2. Start Backend

```bash
cd backend
./mvnw spring-boot:run
```

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Start AI Service

```bash
cd ai-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8001 --reload
```

### 5. Start Optimization Service

```bash
cd optimization-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8002 --reload
```

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Citizen | citizen@nirvana.demo | demo1234 |
| Admin | admin@nirvana.demo | demo1234 |
| Driver | driver@nirvana.demo | demo1234 |

> ⚠️ **DEMO DATA** — All credentials and data are fictional demo values.

## 📁 Project Structure

```
nirvana/
├── frontend/          # React + TypeScript + Vite
├── backend/           # Spring Boot 3 + MongoDB
├── ai-service/        # Python FastAPI (YOLO + XGBoost)
├── optimization-service/  # Python FastAPI (OR-Tools)
├── database/          # MongoDB scripts & seeds
├── docs/              # Architecture & API docs
├── docker/            # Dockerfiles (future)
└── scripts/           # Dev utilities
```

## 💰 Cost

**₹0** — No paid APIs required. Uses only free/open-source technologies:
- OpenStreetMap (free map tiles)
- Local YOLO model (no cloud AI)
- Google OR-Tools (open-source optimizer)
- MongoDB Community Edition (free)

## 📄 License

This project is developed for Smart India Hackathon educational purposes.
