#!/bin/bash

echo "🚀 Starting Real-Time Testing Environment..."
echo ""

# Check if WebSocket server is already running
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null ; then
    echo "✅ WebSocket server already running on port 3001"
else
    echo "📡 Starting WebSocket server on port 3001..."
    npm run ws &
    WS_PID=$!
    echo "WebSocket server started with PID: $WS_PID"
    
    # Wait a moment for server to start
    sleep 2
fi

# Check if Next.js app is already running
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "✅ Next.js app already running on port 3000"
else
    echo "🌐 Starting Next.js app on port 3000..."
    npm run dev &
    NEXT_PID=$!
    echo "Next.js app started with PID: $NEXT_PID"
fi

echo ""
echo "🎯 Testing Environment Ready!"
echo ""
echo "📱 Open these URLs in different browser windows/tabs:"
echo "   • Test Page: http://localhost:3000/test-realtime"
echo "   • Meeting Room: http://localhost:3000/meeting/test-room"
echo ""
echo "🧪 To test real-time features:"
echo "   1. Open the test page in two different browser windows"
echo "   2. Make sure both show 'Connected' status"
echo "   3. Use test controls or draw on whiteboard"
echo "   4. Watch changes appear in real-time across windows"
echo ""
echo "🛑 To stop servers:"
echo "   • Press Ctrl+C in this terminal"
echo "   • Or run: pkill -f 'websocket-server.js' && pkill -f 'next dev'"
echo ""

# Wait for user to stop
wait 