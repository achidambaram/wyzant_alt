import { NextRequest } from 'next/server';

// In-memory storage for WebSocket connections (in production, use Redis or similar)
const connections = new Map<string, Set<WebSocket>>();

export async function GET(
  request: NextRequest,
  { params }: { params: { roomId: string } }
) {
  const roomId = params.roomId;
  
  // Check if this is a WebSocket upgrade request
  const upgrade = request.headers.get('upgrade');
  if (upgrade !== 'websocket') {
    return new Response('Expected WebSocket upgrade', { status: 400 });
  }

  try {
    // Create WebSocket connection
    const { socket, response } = Deno.upgradeWebSocket(request);
    
    // Store the connection
    if (!connections.has(roomId)) {
      connections.set(roomId, new Set());
    }
    connections.get(roomId)!.add(socket);
    
    // Handle WebSocket events
    socket.onopen = () => {
      console.log(`WebSocket connected to room ${roomId}`);
    };
    
    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        // Broadcast message to all other participants in the room
        const roomConnections = connections.get(roomId);
        if (roomConnections) {
          roomConnections.forEach((connection) => {
            if (connection !== socket && connection.readyState === WebSocket.OPEN) {
              connection.send(event.data);
            }
          });
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };
    
    socket.onclose = () => {
      console.log(`WebSocket disconnected from room ${roomId}`);
      
      // Remove the connection
      const roomConnections = connections.get(roomId);
      if (roomConnections) {
        roomConnections.delete(socket);
        if (roomConnections.size === 0) {
          connections.delete(roomId);
        }
      }
    };
    
    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    return response;
  } catch (error) {
    console.error('Failed to upgrade to WebSocket:', error);
    return new Response('Failed to upgrade to WebSocket', { status: 500 });
  }
} 