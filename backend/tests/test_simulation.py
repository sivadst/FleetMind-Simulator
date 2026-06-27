import pytest
from app.engine.simulator import SharedSimulator
from app.engine.map_manager import map_manager

def test_map_manager_fallback():
    map_manager._create_fallback_grid()
    assert len(map_manager.nodes) > 0

def test_simulation_init():
    sim = SharedSimulator()
    sim.start()
    assert len(sim.naive_sim.vehicles) > 0
    assert len(sim.ai_sim.vehicles) > 0

def test_simulation_tick():
    sim = SharedSimulator()
    map_manager._create_fallback_grid() # Use fallback for fast test
    sim.start()
    
    initial_time = sim.naive_sim.time
    sim.tick(1.0)
    
    assert sim.naive_sim.time > initial_time
