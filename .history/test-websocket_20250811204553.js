const WebSocket = require('ws');

// Test WebSocket client
function testWebSocket() {
  console.log('Testing WebSocket connection...');
  
  const ws = new WebSocket('ws://localhost:3001/ws?roomId=test-room&userId=test-user');
  
  ws.on('open', () => {
    console.log('✅ WebSocket connected successfully');
    
    // Send a test message
    const testMessage = {
      type: 'whiteboard',
      roomId: 'test-room',
      userId: 'test-user',
      data: { action: 'test', message: 'Hello WebSocket!' },
      timestamp: Date.now()
    };
    
    ws.send(JSON.stringify(testMessage));
    console.log('📤 Sent test message:', testMessage.type);
  });
  
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      console.log('📥 Received message:', message.type);
      
      if (message.type === 'connected') {
        console.log('✅ Connection confirmed by server');
      }
      
      // Close connection after receiving response
      setTimeout(() => {
        ws.close();
        console.log('🔌 WebSocket connection closed');
        process.exit(0);
      }, 1000);
      
    } catch (error) {
      console.error('❌ Error parsing message:', error);
    }
  });
  
  ws.on('error', (error) => {
    console.error('❌ WebSocket error:', error.message);
    process.exit(1);
  });
  
  ws.on('close', (code, reason) => {
    console.log('🔌 WebSocket closed:', code, reason.toString());
  });
  
  // Timeout after 5 seconds
  setTimeout(() => {
    console.log('⏰ Test timeout - closing connection');
    ws.close();
    process.exit(1);
  }, 5000);
}

// Run test
testWebSocket(); 