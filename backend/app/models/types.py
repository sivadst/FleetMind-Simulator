from enum import Enum
from pydantic import BaseModel, Field
from typing import List, Optional, Tuple

class OrderStatus(str, Enum):
    PENDING = "PENDING"
    ASSIGNED = "ASSIGNED"
    PICKED_UP = "PICKED_UP"
    DELIVERED = "DELIVERED"
    DELAYED = "DELAYED"
    FAILED = "FAILED"

class VehicleStatus(str, Enum):
    IDLE = "IDLE"
    ROUTING = "ROUTING"
    DELIVERING = "DELIVERING"
    CHARGING = "CHARGING"
    OUT_OF_SERVICE = "OUT_OF_SERVICE"

class Location(BaseModel):
    lat: float
    lng: float

class Order(BaseModel):
    id: str
    pickup: Location
    delivery: Location
    status: OrderStatus = OrderStatus.PENDING
    assigned_vehicle_id: Optional[str] = None
    priority: int = 1
    weight: float = 1.0
    created_at: float
    delivered_at: Optional[float] = None

class RoutePoint(BaseModel):
    lat: float
    lng: float

class Vehicle(BaseModel):
    id: str
    location: Location
    status: VehicleStatus = VehicleStatus.IDLE
    battery_level: float = 100.0
    capacity: int = 10
    current_orders: List[str] = []
    route: List[RoutePoint] = []
    destination: Optional[Location] = None
    distance_traveled: float = 0.0

class TrafficEvent(BaseModel):
    id: str
    location: Location
    severity: float # 0.0 to 1.0 (1.0 is closed)
    radius: float # in meters
    description: str

class SimulationMetrics(BaseModel):
    deliveries_completed: int = 0
    orders_pending: int = 0
    active_vehicles: int = 0
    average_eta_minutes: float = 0.0
    distance_traveled_km: float = 0.0
    co2_emissions_kg: float = 0.0
    fleet_utilization_pct: float = 0.0

class SimulationState(BaseModel):
    timestamp: float
    vehicles: List[Vehicle]
    orders: List[Order]
    traffic_events: List[TrafficEvent]
    metrics: SimulationMetrics

class SplitScreenPayload(BaseModel):
    timestamp: float
    naive_state: SimulationState
    ai_state: SimulationState
