import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { SimulationState } from '@/lib/types';

interface MapUIProps {
  state: SimulationState | null;
  theme: 'naive' | 'ai';
}

const CARTO_DARK_MATTER = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

export default function MapUI({ state, theme }: MapUIProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<{ [id: string]: maplibregl.Marker }>({});

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: CARTO_DARK_MATTER,
      center: [-122.405, 37.795], // SF Downtown
      zoom: 13.5,
      pitch: 45,
      interactive: true,
      attributionControl: false
    });

    map.current.on('load', () => {
      if (!map.current) return;
      
      // Setup routes source
      map.current.addSource('routes', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: []
        }
      });

      // Background route line (glow)
      map.current.addLayer({
        id: 'route-lines-glow',
        type: 'line',
        source: 'routes',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': theme === 'ai' ? '#60a5fa' : '#f87171',
          'line-width': 6,
          'line-opacity': 0.2,
          'line-blur': 4
        }
      });

      // Main route line
      map.current.addLayer({
        id: 'route-lines',
        type: 'line',
        source: 'routes',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': theme === 'ai' ? '#3b82f6' : '#ef4444',
          'line-width': 2,
          'line-opacity': 0.8
        }
      });
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [theme]);

  // Update map data
  useEffect(() => {
    if (!map.current || !state) return;

    // Smooth marker updates
    state.vehicles.forEach(vehicle => {
      const isAI = theme === 'ai';
      
      if (!markers.current[vehicle.id]) {
        const el = document.createElement('div');
        el.className = 'w-4 h-4 rounded-full relative shadow-lg flex items-center justify-center';
        el.style.backgroundColor = isAI ? '#2563eb' : '#dc2626';
        
        // Inner dot
        const inner = document.createElement('div');
        inner.className = 'w-1.5 h-1.5 rounded-full bg-white';
        el.appendChild(inner);

        // Pulse ring if moving
        if (vehicle.status !== 'IDLE') {
          const ring = document.createElement('div');
          ring.className = 'absolute inset-0 rounded-full animate-ping opacity-75';
          ring.style.backgroundColor = isAI ? '#60a5fa' : '#f87171';
          el.appendChild(ring);
        }
        
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([vehicle.location.lng, vehicle.location.lat])
          .addTo(map.current!);
          
        markers.current[vehicle.id] = marker;
      } else {
        // Only update position (MapLibre handles smooth CSS transitions if we want, but doing it directly is fine for high freq updates)
        markers.current[vehicle.id].setLngLat([vehicle.location.lng, vehicle.location.lat]);
      }
    });

    // Cleanup old markers
    const currentIds = new Set(state.vehicles.map(v => v.id));
    Object.keys(markers.current).forEach(id => {
      if (!currentIds.has(id)) {
        markers.current[id].remove();
        delete markers.current[id];
      }
    });

    // Update routes
    const routeFeatures: any[] = state.vehicles
      .filter(v => v.route && v.route.length > 0)
      .map(v => ({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: [
            [v.location.lng, v.location.lat],
            ...v.route.map(r => [r.lng, r.lat])
          ]
        }
      }));

    const source = map.current.getSource('routes') as maplibregl.GeoJSONSource;
    if (source) {
      source.setData({
        type: 'FeatureCollection',
        features: routeFeatures
      });
    }

  }, [state, theme]);

  return <div ref={mapContainer} className="w-full h-full" />;
}
