import { useEffect, useState } from 'react';
import { SplitScreenPayload } from '@/lib/types';

export function useSimulationSocket(url: string) {
  const [data, setData] = useState<SplitScreenPayload | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let ws: WebSocket;
    
    const connect = () => {
      // Use env var if available, fallback to localhost
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || url;
      ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        setIsConnected(true);
      };
      
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          setData(payload);
        } catch (e) {
          console.error("Failed to parse websocket message", e);
        }
      };
      
      ws.onclose = () => {
        setIsConnected(false);
        setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      if (ws) {
        ws.onclose = null;
        ws.close();
      }
    };
  }, [url]);

  return { data, isConnected };
}
