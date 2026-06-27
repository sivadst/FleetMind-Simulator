import networkx as nx
import osmnx as ox
import random
import numpy as np

class MapManager:
    def __init__(self):
        self.G = None
        self.nodes = []
        self.edges = []
        self.points_of_interest = []
    
    def load_san_francisco(self):
        # We load a small subset of SF to keep it fast, e.g., the downtown area
        # Bounding box for SF downtown to ensure fast real-time networkx operations
        # north, south, east, west
        n, s, e, w = 37.805, 37.775, -122.385, -122.425
        try:
            # Using simplify=True and strongly connected component
            self.G = ox.graph_from_bbox(bbox=(n, s, e, w), network_type='drive')
            
            # Keep only the largest strongly connected component
            largest_scc = max(nx.strongly_connected_components(self.G), key=len)
            self.G = self.G.subgraph(largest_scc).copy()
            
            self.nodes = list(self.G.nodes(data=True))
            self.edges = list(self.G.edges(data=True))
            print(f"Loaded San Francisco map. Nodes: {len(self.nodes)}, Edges: {len(self.edges)}")
            
        except Exception as e:
            print(f"Failed to load map from OSMnx. Reason: {e}")
            # Fallback to a synthetic grid if offline or error
            self._create_fallback_grid()

    def _create_fallback_grid(self):
        print("Using synthetic grid map fallback")
        self.G = nx.grid_2d_graph(20, 20)
        self.G = self.G.to_directed()
        
        # Add lat/lng to simulate SF coordinates
        base_lat, base_lng = 37.795, -122.405
        for x, y in self.G.nodes():
            self.G.nodes[(x, y)]['y'] = base_lat + (x * 0.002)
            self.G.nodes[(x, y)]['x'] = base_lng + (y * 0.002)
            
        for u, v, d in self.G.edges(data=True):
            d['length'] = 100.0 # meters
            
        self.nodes = list(self.G.nodes(data=True))

    def get_random_node(self):
        if not self.nodes:
            return None
        node_id, data = random.choice(self.nodes)
        return {'id': node_id, 'lat': data['y'], 'lng': data['x']}

    def get_nearest_node(self, lat, lng):
        # Uses osmnx distance
        try:
            return ox.distance.nearest_nodes(self.G, lng, lat)
        except:
            # Fallback for grid
            best_node = None
            min_dist = float('inf')
            for n, d in self.nodes:
                dist = (d['y'] - lat)**2 + (d['x'] - lng)**2
                if dist < min_dist:
                    min_dist = dist
                    best_node = n
            return best_node

    def calculate_shortest_path(self, start_node, end_node, weight='length'):
        try:
            path = nx.shortest_path(self.G, start_node, end_node, weight=weight)
            return path
        except nx.NetworkXNoPath:
            return []
            
    def path_to_coordinates(self, path):
        coords = []
        for n in path:
            data = self.G.nodes[n]
            coords.append({'lat': data['y'], 'lng': data['x']})
        return coords

map_manager = MapManager()
