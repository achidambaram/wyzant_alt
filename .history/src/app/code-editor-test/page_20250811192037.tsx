'use client'

import CodeEditor from '@/components/CodeEditor'

export default function CodeEditorTestPage() {
  return (
    <div className="h-screen w-full m-0 p-0 overflow-hidden">
      <CodeEditor 
        initialCode={`// Test code to demonstrate line number alignment
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate first 10 Fibonacci numbers
const results = [];
for (let i = 0; i < 10; i++) {
  results.push(fibonacci(i));
}

console.log('Fibonacci sequence:', results);
console.log('Sum:', results.reduce((a, b) => a + b, 0));`}
        language="javascript"
        roomId="test-room-123" 
        userId="test-user-456"
      />
    </div>
  )
} 