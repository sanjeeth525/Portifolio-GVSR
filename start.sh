#!/usr/bin/env bash
# Start both backend (port 8001) and frontend (port 5174)
set -e

echo "Starting Hotel Cancellation Dashboard..."

# Backend
cd "$(dirname "$0")/backend"
uvicorn main:app --host 0.0.0.0 --port 8001 &
BACKEND_PID=$!
echo "Backend started (PID $BACKEND_PID) -> http://localhost:8001"

# Frontend
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!
echo "Frontend started (PID $FRONTEND_PID) -> http://localhost:5174"

echo ""
echo "Dashboard:  http://localhost:5174"
echo "API docs:   http://localhost:8001/docs"
echo ""
echo "To enable AI chatbot, set ANTHROPIC_API_KEY in backend/.env"
echo "Press Ctrl+C to stop both servers"

wait
