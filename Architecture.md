# Architecture

## High-Level System Architecture

```mermaid
graph TD
    A[Next.js Client] <-->|WebSockets| B(FastAPI Server)
    B --> C{Simulation Engine}
    C --> D[Naive Dispatcher]
    C --> E[FleetMind AI]
    C --> F[(SQLite Memory DB)]
    C --> G[Traffic Engine]
```

## Data Flow
- Continuous background task updates simulation states every 500ms
- WebSocket broadcast pushes state payload to all connected clients
- The UI reacts immediately to WebSocket events, bypassing React typical API polling