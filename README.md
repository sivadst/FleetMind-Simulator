# FleetMind Simulator

## AI-Powered Smart Logistics, Fleet Optimization & Digital Twin Platform

FleetMind Simulator is an enterprise-grade logistics digital twin platform that simulates a city's delivery network and demonstrates how AI optimizes fleet operations in real time.

This platform simulates an entire city's delivery operations using synthetic data, providing a command center view of live vehicles, orders, dynamic traffic, and AI-driven route optimization.

### Features
- Live City Simulation (San Francisco)
- Split-Screen Route Comparison (Naive vs FleetMind AI)
- AI Dispatch Center
- Delivery Analytics & Carbon Emission Dashboard
- Simulation Controls

### Tech Stack
- **Frontend:** Next.js 15, React 19, TypeScript, TailwindCSS, MapLibre GL JS, Recharts, TanStack Table
- **Backend:** Python 3.12, FastAPI, WebSockets, NetworkX, Pandas, NumPy
- **Deployment:** Docker, Docker Compose

### Quickstart

#### Requirements
- Node.js 20+
- Python 3.12+
- Docker & Docker Compose

#### Running via Docker Compose
```bash
docker-compose up --build
```
The frontend will be available at `http://localhost:3000` and the backend WebSocket API at `ws://localhost:8000`.

#### Running Locally
1. Start the Backend:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

2. Start the Frontend:
```bash
cd frontend
npm install
npm run dev
```

### Note
The provided ZIP archive `fleetmind-simulator.zip` contains all source code and documentation required to run the application immediately.