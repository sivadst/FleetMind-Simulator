import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.api.websockets import router as ws_router, simulation_loop

# Setup minimal logging
logging.basicConfig(level=logging.INFO)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start the simulation background task
    loop_task = asyncio.create_task(simulation_loop())
    yield
    # Cleanup on shutdown
    loop_task.cancel()

app = FastAPI(title="FleetMind Simulator Backend", lifespan=lifespan)

# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ws_router)

@app.get("/")
def read_root():
    return {"message": "FleetMind Simulator API is running"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
