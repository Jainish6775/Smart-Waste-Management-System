#!/bin/bash

# Ensure script stops background jobs on Ctrl+C (SIGINT/SIGTERM) or exit
cleanup() {
    echo ""
    echo "🛑 Stopping all backend services..."
    kill $(jobs -p) 2>/dev/null
    exit 0
}

trap cleanup INT TERM EXIT

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=================================================="
echo "🚀 Starting NIRVANA Backend Microservices"
echo "=================================================="

# 1. Start AI Service (Port 8001)
echo "📦 [1/3] Starting AI Service on port 8001..."
cd "$ROOT_DIR/ai-service"
if [ -d "venv" ]; then
    source venv/bin/activate
fi
uvicorn main:app --port 8001 &
AI_PID=$!

# 2. Start Optimization Service (Port 8002)
echo "📦 [2/3] Starting Optimization Service on port 8002..."
cd "$ROOT_DIR/optimization-service"
if [ -d "venv" ]; then
    source venv/bin/activate
fi
uvicorn main:app --port 8002 &
OPT_PID=$!

# 3. Start Spring Boot Backend (Port 8080)
echo "📦 [3/3] Starting Java Spring Boot Backend on port 8080..."
cd "$ROOT_DIR/backend"
./mvnw spring-boot:run -Dmaven.test.skip=true
