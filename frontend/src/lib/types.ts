export type Location = {
    lat: number;
    lng: number;
  };
  
  export type RoutePoint = {
    lat: number;
    lng: number;
  };
  
  export type Order = {
    id: string;
    pickup: Location;
    delivery: Location;
    status: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'DELAYED' | 'FAILED';
    assigned_vehicle_id: string | null;
    priority: number;
    weight: number;
    created_at: number;
    delivered_at: number | null;
  };
  
  export type Vehicle = {
    id: string;
    location: Location;
    status: 'IDLE' | 'ROUTING' | 'DELIVERING' | 'CHARGING' | 'OUT_OF_SERVICE';
    battery_level: number;
    capacity: number;
    current_orders: string[];
    route: RoutePoint[];
    destination: Location | null;
    distance_traveled: number;
  };
  
  export type SimulationMetrics = {
    deliveries_completed: number;
    orders_pending: number;
    active_vehicles: number;
    average_eta_minutes: number;
    distance_traveled_km: number;
    co2_emissions_kg: number;
    fleet_utilization_pct: number;
  };
  
  export type SimulationState = {
    timestamp: number;
    vehicles: Vehicle[];
    orders: Order[];
    traffic_events: any[];
    metrics: SimulationMetrics;
  };
  
  export type SplitScreenPayload = {
    timestamp: number;
    naive_state: SimulationState;
    ai_state: SimulationState;
  };
