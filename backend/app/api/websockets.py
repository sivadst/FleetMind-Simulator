import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List
from app.engine.simulator import simulator
from app.models.types import SplitScreenPayload

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except RuntimeError:
                # Connection might have dropped
                self.disconnect(connection)

manager = ConnectionManager()

@router.websocket("/ws/simulation")
async def simulation_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # We just keep connection alive, frontend doesn't need to send much unless sending commands
            data = await websocket.receive_text()
            # Handle incoming commands like "PAUSE", "RESUME" here if needed
    except WebSocketDisconnect:
        manager.disconnect(websocket)

async def simulation_loop():
    simulator.start()
    while True:
        # 1.0 sim seconds per tick. At 1 tick/sec real time, sim is 1x speed.
        simulator.tick(1.0)
        
        naive_state = simulator.naive_sim.get_state()
        ai_state = simulator.ai_sim.get_state()
        
        payload = SplitScreenPayload(
            timestamp=simulator.naive_sim.time,
            naive_state=naive_state,
            ai_state=ai_state
        )
        
        # Broadcast via our manager
        await manager.broadcast(payload.model_dump(mode='json'))
        
        # Target 500ms real-time delay (2 ticks per real second)
        await asyncio.sleep(0.5)
