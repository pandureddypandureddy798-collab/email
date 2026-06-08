#!/bin/bash

# Phishing Email Detection Model - Startup Script
# Starts both the Python ML API server and Next.js frontend

echo "=========================================="
echo "Phishing Email Detection System"
echo "=========================================="
echo ""

# Start Python API server
echo "[1/2] Starting Python ML API server..."
source .venv/bin/activate
python api_server.py &
PYTHON_PID=$!
echo "Python API Server PID: $PYTHON_PID"
sleep 2

# Start Next.js development server
echo "[2/2] Starting Next.js frontend..."
npm run dev &
NEXTJS_PID=$!
echo "Next.js Frontend PID: $NEXTJS_PID"
echo ""

echo "=========================================="
echo "Services Starting..."
echo "=========================================="
echo "ML API Server: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo "API Health: http://localhost:5000/api/health"
echo ""
echo "Press Ctrl+C to stop all services"
echo "=========================================="
echo ""

# Wait for both processes
wait $PYTHON_PID $NEXTJS_PID
