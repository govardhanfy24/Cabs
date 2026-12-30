from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, List

router = APIRouter(tags=["WebSocket"])

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, ride_id: int, websocket: WebSocket):
        await websocket.accept()
        if ride_id not in self.active_connections:
            self.active_connections[ride_id] = []
        self.active_connections[ride_id].append(websocket)

    def disconnect(self, ride_id: int, websocket: WebSocket):
        if ride_id in self.active_connections:
            if websocket in self.active_connections[ride_id]:
                self.active_connections[ride_id].remove(websocket)
            if not self.active_connections[ride_id]:
                del self.active_connections[ride_id]

    async def broadcast_to_ride(self, ride_id: int, message: dict):
        if ride_id in self.active_connections:
            for connection in self.active_connections[ride_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    pass

manager = ConnectionManager()

@router.websocket("/ws/ride/{ride_id}")
async def ride_websocket(websocket: WebSocket, ride_id: int):
    await manager.connect(ride_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            # Broadcast location or status update to all connected clients on this ride
            await manager.broadcast_to_ride(ride_id, data)
    except WebSocketDisconnect:
        manager.disconnect(ride_id, websocket)
