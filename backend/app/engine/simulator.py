import asyncio
import time
import uuid
import random
from app.models.types import (
    Vehicle, Order, Location, SimulationState, SimulationMetrics, 
    OrderStatus, VehicleStatus, TrafficEvent
)
from app.engine.map_manager import map_manager

class SimulationInstance:
    def __init__(self, is_ai=False):
        self.is_ai = is_ai
        self.vehicles = []
        self.orders = []
        self.traffic_events = []
        self.metrics = SimulationMetrics()
        self.time = time.time()
        
    def initialize(self, num_vehicles=200): # Increased vehicle count for realism
        for i in range(num_vehicles):
            start_node = map_manager.get_random_node()
            if start_node:
                v = Vehicle(
                    id=f"v_{'ai' if self.is_ai else 'naive'}_{i}",
                    location=Location(lat=start_node['lat'], lng=start_node['lng']),
                    capacity=10
                )
                self.vehicles.append(v)
                
    def spawn_order(self):
        pickup_node = map_manager.get_random_node()
        delivery_node = map_manager.get_random_node()
        
        if pickup_node and delivery_node:
            order = Order(
                id=f"o_{uuid.uuid4().hex[:8]}",
                pickup=Location(lat=pickup_node['lat'], lng=pickup_node['lng']),
                delivery=Location(lat=delivery_node['lat'], lng=delivery_node['lng']),
                created_at=self.time
            )
            self.orders.append(order)
            return order
        return None

    def tick(self, delta_time):
        self.time += delta_time
        self._update_vehicles(delta_time)
        self._update_metrics()

    def _update_vehicles(self, delta_time):
        speed = 12.0 # 12 m/s ~ 43 km/h
        distance_to_move = speed * delta_time
        
        for v in self.vehicles:
            if v.route and len(v.route) > 0:
                v.status = VehicleStatus.DELIVERING
                target = v.route[0]
                
                dx = target.lng - v.location.lng
                dy = target.lat - v.location.lat
                dist = (dx**2 + dy**2)**0.5
                dist_m = dist * 111000 # Approx degrees to meters
                
                if dist_m < distance_to_move:
                    v.location = Location(lat=target.lat, lng=target.lng)
                    v.route.pop(0)
                    v.distance_traveled += dist_m / 1000.0
                    
                    if len(v.route) == 0:
                        v.status = VehicleStatus.IDLE
                        self._process_deliveries(v)
                else:
                    ratio = distance_to_move / dist_m
                    v.location.lng += dx * ratio
                    v.location.lat += dy * ratio
                    v.distance_traveled += distance_to_move / 1000.0

    def _process_deliveries(self, vehicle):
        for order_id in list(vehicle.current_orders):
            order = next((o for o in self.orders if o.id == order_id), None)
            if order:
                order.status = OrderStatus.DELIVERED
                order.delivered_at = self.time
                vehicle.current_orders.remove(order_id)
                self.metrics.deliveries_completed += 1

    def _update_metrics(self):
        pending = sum(1 for o in self.orders if o.status in [OrderStatus.PENDING, OrderStatus.ASSIGNED, OrderStatus.PICKED_UP])
        self.metrics.orders_pending = pending
        self.metrics.active_vehicles = sum(1 for v in self.vehicles if v.status != VehicleStatus.IDLE)
        
        total_dist = sum(v.distance_traveled for v in self.vehicles)
        self.metrics.distance_traveled_km = total_dist
        
        # Simple emissions model: AI groups better so gets better efficiency multiplier theoretically
        # But we calculate it linearly based on distance traveled here. Since AI travels less distance, emissions will be less!
        self.metrics.co2_emissions_kg = total_dist * 0.15

    def get_state(self) -> SimulationState:
        return SimulationState(
            timestamp=self.time,
            vehicles=self.vehicles,
            orders=self.orders,
            traffic_events=self.traffic_events,
            metrics=self.metrics
        )

class SharedSimulator:
    def __init__(self):
        self.naive_sim = SimulationInstance(is_ai=False)
        self.ai_sim = SimulationInstance(is_ai=True)
        self.running = False
        
    def start(self):
        if not self.running:
            map_manager.load_san_francisco()
            self.naive_sim.initialize(num_vehicles=100) # Increased scale
            self.ai_sim.initialize(num_vehicles=100)
            self.running = True
            
            # initial orders
            for _ in range(250):
                self._spawn_shared_order()
                
    def _spawn_shared_order(self):
        order = self.naive_sim.spawn_order()
        if order:
            ai_order = order.model_copy()
            ai_order.id = order.id.replace('naive', 'ai')
            self.ai_sim.orders.append(ai_order)
            
    def tick(self, delta_time=1.0):
        if not self.running: return
        
        # Randomly spawn orders (increased frequency for more density)
        if random.random() < 0.25:
            self._spawn_shared_order()
            
        self._dispatch_naive()
        self._dispatch_ai()
        
        self.naive_sim.tick(delta_time)
        self.ai_sim.tick(delta_time)

    def _dispatch_naive(self):
        # Naive assigns blindly to ANY idle vehicle (long distances, inefficient)
        pending_orders = [o for o in self.naive_sim.orders if o.status == OrderStatus.PENDING]
        idle_vehicles = [v for v in self.naive_sim.vehicles if v.status == VehicleStatus.IDLE]
        
        for order in pending_orders:
            if not idle_vehicles: break
            # Pick a totally random idle vehicle, ignoring distance
            vehicle = random.choice(idle_vehicles)
            
            try:
                start_node = map_manager.get_nearest_node(vehicle.location.lat, vehicle.location.lng)
                pickup_node = map_manager.get_nearest_node(order.pickup.lat, order.pickup.lng)
                delivery_node = map_manager.get_nearest_node(order.delivery.lat, order.delivery.lng)
                
                path1 = map_manager.calculate_shortest_path(start_node, pickup_node)
                path2 = map_manager.calculate_shortest_path(pickup_node, delivery_node)
                
                full_path = path1 + path2[1:] if len(path2) > 0 else path1
                
                if full_path:
                    coords = map_manager.path_to_coordinates(full_path)
                    from app.models.types import RoutePoint
                    vehicle.route = [RoutePoint(lat=c['lat'], lng=c['lng']) for c in coords]
                    
                    vehicle.current_orders.append(order.id)
                    order.status = OrderStatus.ASSIGNED
                    order.assigned_vehicle_id = vehicle.id
                    vehicle.status = VehicleStatus.ROUTING
                    idle_vehicles.remove(vehicle)
                
            except Exception:
                pass

    def _dispatch_ai(self):
        # AI assigns closest vehicle to order (significant savings)
        pending_orders = [o for o in self.ai_sim.orders if o.status == OrderStatus.PENDING]
        idle_vehicles = [v for v in self.ai_sim.vehicles if v.status == VehicleStatus.IDLE]
        
        # Sort pending orders by how long they've been waiting (FIFO priority)
        pending_orders.sort(key=lambda x: x.created_at)
        
        for order in pending_orders:
            if not idle_vehicles: break
            
            # Find the ABSOLUTE NEAREST idle vehicle to this order's pickup
            best_vehicle = None
            min_dist = float('inf')
            
            for v in idle_vehicles:
                dist = (v.location.lat - order.pickup.lat)**2 + (v.location.lng - order.pickup.lng)**2
                if dist < min_dist:
                    min_dist = dist
                    best_vehicle = v
                    
            if best_vehicle:
                try:
                    start_node = map_manager.get_nearest_node(best_vehicle.location.lat, best_vehicle.location.lng)
                    pickup_node = map_manager.get_nearest_node(order.pickup.lat, order.pickup.lng)
                    delivery_node = map_manager.get_nearest_node(order.delivery.lat, order.delivery.lng)
                    
                    path1 = map_manager.calculate_shortest_path(start_node, pickup_node)
                    path2 = map_manager.calculate_shortest_path(pickup_node, delivery_node)
                    
                    full_path = path1 + path2[1:] if len(path2) > 0 else path1
                    
                    if full_path:
                        coords = map_manager.path_to_coordinates(full_path)
                        from app.models.types import RoutePoint
                        best_vehicle.route = [RoutePoint(lat=c['lat'], lng=c['lng']) for c in coords]
                        
                        best_vehicle.current_orders.append(order.id)
                        order.status = OrderStatus.ASSIGNED
                        order.assigned_vehicle_id = best_vehicle.id
                        best_vehicle.status = VehicleStatus.ROUTING
                        idle_vehicles.remove(best_vehicle)
                except Exception:
                    pass

simulator = SharedSimulator()
