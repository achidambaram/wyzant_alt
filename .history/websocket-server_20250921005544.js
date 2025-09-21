const WebSocket = require('ws');

const wss = new WebSocket.Server({
  port: 9001,
  host: '0.0.0.0'  // Bind to all network interfaces
});

// Store active connections by room
const rooms = new Map();

console.log('WebSocket server starting on port 8081...');

wss.on('connection', (ws, req) => {
  // Parse query parameters
  const url = new URL(req.url, 'http://localhost:8081');
  const roomId = url.searchParams.get('roomId');
  const userId = url.searchParams.get('userId');

  if (!roomId || !userId) {
    ws.close(1008, 'Missing roomId or userId');
    return;
  }

  console.log(`User ${userId} connecting to room ${roomId}`);

  // Add connection to room
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Map());
  }
  
  const room = rooms.get(roomId);
  room.set(userId, ws);

  // Store room and user info on the connection
  ws.roomId = roomId;
  ws.userId = userId;

  // Notify other participants in the room
  room.forEach((client, clientUserId) => {
    if (clientUserId !== userId && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'join',
        roomId,
        userId,
        data: { timestamp: Date.now() },
        timestamp: Date.now()
      }));
    }
  });

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      console.log(`Message from ${userId} in room ${roomId}:`, message.type);

      // Broadcast message to other participants in the room
      room.forEach((client, clientUserId) => {
        if (clientUserId !== userId && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(message));
        }
      });

    } catch (error) {
      console.error('Error parsing message:', error);
    }
  });

  ws.on('close', (code, reason) => {
    console.log(`User ${userId} disconnected from room ${roomId}:`, code, reason.toString());
    
    // Remove from room
    if (room.has(userId)) {
      room.delete(userId);
    }

    // Clean up empty rooms
    if (room.size === 0) {
      rooms.delete(roomId);
      console.log(`Room ${roomId} cleaned up`);
    } else {
      // Notify other participants
      room.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({
            type: 'leave',
            roomId,
            userId,
            data: { timestamp: Date.now() },
            timestamp: Date.now()
          }));
        }
      });
    }
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error for user ${userId} in room ${roomId}:`, error);
  });

  // Send connection confirmation
  ws.send(JSON.stringify({
    type: 'connected',
    roomId,
    userId,
    data: { timestamp: Date.now() },
    timestamp: Date.now()
  }));
});

// Handle server shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down WebSocket server...');
  wss.close(() => {
    console.log('WebSocket server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\nShutting down WebSocket server...');
  wss.close(() => {
    console.log('WebSocket server closed');
    process.exit(0);
  });
});

console.log('WebSocket server ready!'); 