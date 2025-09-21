"use strict";exports.id=229,exports.ids=[229],exports.modules={11229:(e,t,a)=>{a.d(t,{Z:()=>o});var r=a(95344),s=a(3729),n=a(57946);function o({initialCode:e="",language:t="javascript",roomId:a,userId:o}){let[l,i]=(0,s.useState)(e),[d,c]=(0,s.useState)(t),[u,m]=(0,s.useState)("dark"),[p,x]=(0,s.useState)(14),[h,b]=(0,s.useState)(!1),[g,f]=(0,s.useState)(!0),[v,w]=(0,s.useState)(!1),[D,y]=(0,s.useState)([]),[j,k]=(0,s.useState)(!0),[N,C]=(0,s.useState)(!1),[E,S]=(0,s.useState)(0),[T,$]=(0,s.useState)({}),[F,R]=(0,s.useState)(!1),[L,M]=(0,s.useState)([]),[I,z]=(0,s.useState)(!0),[H,O]=(0,s.useState)([]),[P,A]=(0,s.useState)({avgExecutionTime:0,successRate:0}),U=(0,s.useRef)(null),_=(0,s.useRef)(null),B=(0,s.useRef)(null),q=(0,s.useRef)(null),Y=(0,s.useRef)(null),J=(0,s.useRef)(null),G=[{name:"Dark",value:"dark",bg:"bg-slate-900",text:"text-slate-100",border:"border-slate-700"},{name:"Light",value:"light",bg:"bg-white",text:"text-slate-900",border:"border-slate-200"}],K={javascript:`// Interactive JavaScript Example
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate and display first 15 Fibonacci numbers
const results = [];
for (let i = 0; i < 15; i++) {
  results.push(fibonacci(i));
}

console.log('Fibonacci sequence:', results);
console.log('Sum of first 15 numbers:', results.reduce((a, b) => a + b, 0));`,python:`# Interactive Python Example
import math

def calculate_circle_properties(radius):
    area = math.pi * radius ** 2
    circumference = 2 * math.pi * radius
    return area, circumference

# Test with different radii
radii = [1, 2, 3, 4, 5]
for r in radii:
    area, circ = calculate_circle_properties(r)
    print(f"Radius {r}: Area = {area:.2f}, Circumference = {circ:.2f}")`,html:`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Interactive Demo</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .container { max-width: 600px; margin: 0 auto; }
        button { padding: 10px 20px; margin: 5px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }
        button:hover { background: #0056b3; }
        .output { margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Interactive HTML Demo</h1>
        <button onclick="showMessage()">Click Me!</button>
        <button onclick="calculateSum()">Calculate Sum</button>
        <div id="output" class="output">Output will appear here...</div>
    </div>
    
    <script>
        function showMessage() {
            document.getElementById('output').innerHTML = 'Hello from JavaScript!';
        }
        
        function calculateSum() {
            const sum = Array.from({length: 10}, (_, i) => i + 1).reduce((a, b) => a + b, 0);
            document.getElementById('output').innerHTML = 'Sum of 1 to 10: ' + sum;
        }
    </script>
</body>
</html>`,css:`/* Interactive CSS Example */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
}

.container {
    max-width: 800px;
    margin: 0 auto;
    background: white;
    padding: 30px;
    border-radius: 15px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
}

.button {
    display: inline-block;
    padding: 12px 24px;
    margin: 10px;
    background: linear-gradient(45deg, #ff6b6b, #ee5a24);
    color: white;
    text-decoration: none;
    border-radius: 25px;
    transition: all 0.3s ease;
    cursor: pointer;
}

.button:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.2);
}

.animated-box {
    width: 100px;
    height: 100px;
    background: linear-gradient(45deg, #00d2ff, #3a7bd5);
    margin: 20px;
    border-radius: 10px;
    animation: bounce 2s infinite;
}

@keyframes bounce {
    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(-30px); }
    60% { transform: translateY(-15px); }
}`,sql:`-- SQL Example
SELECT 
    u.first_name,
    u.last_name,
    COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.created_at >= '2023-01-01'
GROUP BY u.id, u.first_name, u.last_name
HAVING COUNT(o.id) > 0
ORDER BY order_count DESC;`};(0,s.useEffect)(()=>{let e=e=>{e.userId!==o&&(i(e.code),c(e.language),m(e.theme),e.selection&&eu(e.userId,e.selection))},t=e=>{M(t=>[...t,{id:e.userId,name:e.name,cursor:{line:0,ch:0}}])},a=e=>{M(t=>t.filter(t=>t.id!==e.userId))};return n.p.on("codeEditorSync",e),n.p.on("collaboratorJoin",t),n.p.on("collaboratorLeave",a),()=>{n.p.off("codeEditorSync",e),n.p.off("collaboratorJoin",t),n.p.off("collaboratorLeave",a)}},[a,o]),(0,s.useEffect)(()=>(N&&l.trim()&&(J.current&&clearTimeout(J.current),J.current=setTimeout(()=>{er()},1e3)),()=>{J.current&&clearTimeout(J.current)}),[l,N]),(0,s.useEffect)(()=>{F&&Y.current&&em()},[l,d,F]),(0,s.useEffect)(()=>{H.length>0&&A({avgExecutionTime:H.reduce((e,t)=>e+t.executionTime,0)/H.length,successRate:H.filter(e=>!e.error).length/H.length*100})},[H]);let[V,Z]=(0,s.useState)(1),[Q,W]=(0,s.useState)(384),X=()=>{if(U.current&&B.current){let e=Math.max(l.split("\n").length,1);Z(e);let t=B.current.clientHeight||.6*window.innerHeight,a=1.6*p,r=e*a+32,s=Math.max(r,t);U.current.style.height=`${s}px`,W(s),_.current&&(_.current.style.height=`${s}px`,_.current.style.fontSize=`${p}px`,_.current.style.lineHeight=`${1.6*p}px`),console.log("Updated dimensions:",{newLineCount:e,newHeight:s,contentHeight:r,containerHeight:t,lineHeight:a,padding:32,fontSize:p})}},ee=e=>{x(e),setTimeout(()=>X(),0)};(0,s.useEffect)(()=>{X()},[l,p]),(0,s.useEffect)(()=>{_.current&&(_.current.style.height=`${Q}px`,_.current.style.fontSize=`${p}px`,_.current.style.lineHeight=`${1.6*p}px`)},[Q,p]),(0,s.useEffect)(()=>{_.current&&_.current.querySelectorAll(".line-number").forEach((e,t)=>{e instanceof HTMLElement&&(e.style.fontSize=`${p}px`,e.style.lineHeight=`${1.6*p}px`,e.style.height=`${1.6*p}px`)})},[p]),(0,s.useEffect)(()=>{if(Z(Math.max(e.split("\n").length,1)),requestAnimationFrame(()=>{X()}),B.current){let e=new ResizeObserver(()=>{X()});return e.observe(B.current),()=>{e.disconnect()}}},[]),(0,s.useEffect)(()=>{let e=document.createElement("style");e.textContent=`
      .code-editor {
        margin: 0 !important;
        padding: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        border: none !important;
        outline: none !important;
        overflow: hidden !important;
      }
      
      .code-editor * {
        box-sizing: border-box;
      }
      
      .code-editor textarea {
        margin: 0 !important;
        border: none !important;
        outline: none !important;
        resize: none !important;
      }
      
      /* Zoom-responsive toolbar */
      .code-editor .toolbar-responsive {
        transform-origin: top left;
        transition: all 0.2s ease;
      }
      
      /* Ensure buttons don't get too cramped on zoom */
      @media screen and (max-resolution: 1dppx) {
        .code-editor button {
          min-width: max-content;
          padding: 0.5rem 0.75rem;
        }
      }
      
      /* Handle high zoom levels */
      @media screen and (min-resolution: 2dppx) {
        .code-editor .toolbar-responsive {
          gap: 0.75rem;
        }
      }
      
      /* Ensure proper spacing at different zoom levels */
      .code-editor .zoom-adaptive {
        gap: clamp(0.5rem, 1vw, 1rem);
      }
    `,document.head.appendChild(e);let t=()=>{let e=window.devicePixelRatio||1,t=document.querySelector(".toolbar-responsive");t&&(e>1.5?(t.style.gap="1rem",t.style.padding="1rem 1.5rem"):(e>1.2?t.style.gap="0.75rem":t.style.gap="0.5rem",t.style.padding="0.75rem 1rem"))};return t(),window.addEventListener("resize",t),()=>{document.head.removeChild(e),window.removeEventListener("resize",t)}},[]);let et=e=>{c(e),K[e]&&i(K[e]),n.p.syncCodeEditor({code:l,language:e,theme:u,userId:o})},ea=e=>{m(e),n.p.syncCodeEditor({code:l,language:d,theme:e,userId:o})},er=async()=>{if(!l.trim()||v)return;w(!0);let e=performance.now();try{let t={output:"",error:null,executionTime:0,timestamp:Date.now(),userId:o};switch(d){case"javascript":t=await es(l);break;case"python":t=await en(l);break;case"html":t=await eo(l);break;case"css":t=await el(l);break;default:t={output:`Language '${d}' execution not yet implemented.`,error:null,executionTime:0,timestamp:Date.now(),userId:o}}t.executionTime=performance.now()-e,S(t.executionTime),y(e=>[t,...e.slice(0,9)]),O(e=>[...e,t]),q.current&&(q.current.scrollTop=0)}catch(a){let t={output:"",error:a instanceof Error?a.message:"Unknown error occurred",executionTime:performance.now()-e,timestamp:Date.now(),userId:o};y(e=>[t,...e.slice(0,9)]),O(e=>[...e,t])}finally{w(!1)}},es=async e=>new Promise(t=>{let a=console.log,r=[];console.log=(...e)=>{r.push(e.map(e=>"object"==typeof e?JSON.stringify(e,null,2):String(e)).join(" "))};try{let a=`
          (function() {
            'use strict';
            ${e}
          })();
        `;Function(a)(),t({output:r.join("\n"),error:null,executionTime:0,timestamp:Date.now(),userId:o})}catch(e){t({output:r.join("\n"),error:e instanceof Error?e.message:"Execution error",executionTime:0,timestamp:Date.now(),userId:o})}finally{console.log=a}}),en=async e=>(await new Promise(e=>setTimeout(e,100)),e.includes("print("))?{output:"Python execution would run here using Pyodide\nOutput: Mock Python result",error:null,executionTime:0,timestamp:Date.now(),userId:o}:{output:"Python code executed successfully",error:null,executionTime:0,timestamp:Date.now(),userId:o},eo=async e=>({output:"HTML rendered in preview panel",error:null,executionTime:0,timestamp:Date.now(),userId:o}),el=async e=>({output:"CSS applied to preview panel",error:null,executionTime:0,timestamp:Date.now(),userId:o}),ei=async()=>{try{await navigator.clipboard.writeText(l),console.log("Code copied to clipboard!")}catch(e){console.error("Failed to copy code:",e)}},ed=e=>({javascript:"js",typescript:"ts",python:"py",java:"java",cpp:"cpp",csharp:"cs",php:"php",ruby:"rb",go:"go",rust:"rs",swift:"swift",kotlin:"kt",html:"html",css:"css",sql:"sql",json:"json",xml:"xml",yaml:"yml",markdown:"md",bash:"sh"})[e]||"txt",ec=e=>({javascript:"⚡",typescript:"\uD83D\uDD37",python:"\uD83D\uDC0D",java:"☕",cpp:"⚙️",csharp:"\uD83D\uDD37",php:"\uD83D\uDC18",ruby:"\uD83D\uDC8E",go:"\uD83D\uDC39",rust:"\uD83E\uDD80",swift:"\uD83C\uDF4E",kotlin:"\uD83D\uDD37",html:"\uD83C\uDF10",css:"\uD83C\uDFA8",sql:"\uD83D\uDDC4️",json:"\uD83D\uDCC4",xml:"\uD83D\uDCCB",yaml:"\uD83D\uDCDD",markdown:"\uD83D\uDCDD",bash:"\uD83D\uDCBB"})[e]||"\uD83D\uDCC4",eu=(e,t)=>{M(a=>a.map(a=>a.id===e?{...a,cursor:t}:a))},em=()=>{let e=Y.current;if(!e)return;let t="",a="",r="";"html"===d?t=l:"css"===d?a=l:"javascript"===d&&(r=l);let s=`
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Live Preview</title>
          ${a?`<style>${a}</style>`:""}
      </head>
      <body>
          ${t}
          ${r?`<script>${r}</script>`:""}
      </body>
      </html>
    `;e.src="data:text/html;charset=utf-8,"+encodeURIComponent(s)},ep=G.find(e=>e.value===u);return(0,r.jsxs)("div",{className:`code-editor h-full w-full flex flex-col ${ep?.bg} ${ep?.text} overflow-hidden m-0 p-0`,children:[(0,r.jsxs)("div",{className:"flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 dark:from-slate-800 dark:to-slate-900 dark:border-slate-700 min-h-[60px] toolbar-responsive",children:[(0,r.jsxs)("div",{className:"flex items-center gap-4 lg:gap-6 zoom-adaptive",children:[(0,r.jsxs)("div",{className:"flex items-center gap-2 lg:gap-3",children:[r.jsx("span",{className:"text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap",children:"Language:"}),r.jsx("select",{value:d,onChange:e=>et(e.target.value),className:"px-2 lg:px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md min-w-[100px]",children:["javascript","typescript","python","java","cpp","csharp","php","ruby","go","rust","swift","kotlin","html","css","sql","json","xml","yaml","markdown","bash"].map(e=>(0,r.jsxs)("option",{value:e,className:"flex items-center space-x-2",children:[r.jsx("span",{children:ec(e)}),r.jsx("span",{children:e.toUpperCase()})]},e))})]}),(0,r.jsxs)("div",{className:"flex items-center gap-2 lg:gap-3",children:[r.jsx("span",{className:"text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap",children:"Theme:"}),r.jsx("select",{value:u,onChange:e=>ea(e.target.value),className:"px-2 lg:px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md min-w-[80px]",children:G.map(e=>r.jsx("option",{value:e.value,children:e.name},e.value))})]}),(0,r.jsxs)("div",{className:"flex items-center gap-2 lg:gap-3",children:[r.jsx("span",{className:"text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap",children:"Font:"}),r.jsx("select",{value:p,onChange:e=>ee(Number(e.target.value)),className:"px-2 lg:px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md min-w-[70px]",children:[10,12,14,16,18,20,22,24].map(e=>(0,r.jsxs)("option",{value:e,children:[e,"px"]},e))})]})]}),(0,r.jsxs)("div",{className:"flex items-center gap-2 lg:gap-3 zoom-adaptive",children:[(0,r.jsxs)("button",{onClick:()=>z(!I),className:`px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${I?"bg-emerald-500 text-white shadow-md shadow-emerald-500/25 hover:bg-emerald-600 hover:shadow-lg":"bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 hover:shadow-md"}`,title:"Toggle collaboration mode",children:[r.jsx("span",{className:"mr-1 lg:mr-2",children:I?"\uD83D\uDC65":"\uD83D\uDC64"}),r.jsx("span",{className:"hidden sm:inline",children:I?"Collaborating":"Solo"})]}),["html","css","javascript"].includes(d)&&(0,r.jsxs)("button",{onClick:()=>R(!F),className:`px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${F?"bg-blue-500 text-white shadow-md shadow-blue-500/25 hover:bg-blue-600 hover:shadow-lg":"bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 hover:shadow-md"}`,title:"Toggle live preview",children:[r.jsx("span",{className:"mr-1 lg:mr-2",children:"\uD83D\uDC41️"}),r.jsx("span",{className:"hidden sm:inline",children:"Preview"})]}),(0,r.jsxs)("button",{onClick:()=>C(!N),className:`px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${N?"bg-purple-500 text-white shadow-md shadow-purple-500/25 hover:bg-purple-600 hover:shadow-lg":"bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 hover:shadow-md"}`,title:"Auto-execute code on changes",children:[r.jsx("span",{className:"mr-1 lg:mr-2",children:"⚡"}),r.jsx("span",{className:"hidden sm:inline",children:"Auto-run"})]}),r.jsx("button",{onClick:er,disabled:v,className:"px-4 lg:px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm font-semibold hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 shadow-md shadow-green-500/25 hover:shadow-lg transition-all duration-200 flex items-center gap-1 lg:gap-2 whitespace-nowrap",children:v?(0,r.jsxs)(r.Fragment,{children:[r.jsx("div",{className:"w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"}),r.jsx("span",{children:"Running..."})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx("span",{children:"▶️"}),r.jsx("span",{children:"Run Code"})]})})]})]}),I&&L.length>0&&r.jsx("div",{className:"px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20 dark:border-blue-700",children:(0,r.jsxs)("div",{className:"flex items-center space-x-3",children:[r.jsx("span",{className:"text-sm font-medium text-blue-700 dark:text-blue-300",children:"\uD83D\uDC65 Collaborating with:"}),L.map(e=>(0,r.jsxs)("span",{className:"inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium",children:[e.name,r.jsx("span",{className:"ml-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"})]},e.id))]})}),r.jsx("div",{className:"px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700",children:(0,r.jsxs)("div",{className:"flex items-center space-x-6 text-sm text-slate-600 dark:text-slate-400",children:[(0,r.jsxs)("div",{className:"flex items-center space-x-2",children:[r.jsx("span",{className:"font-semibold text-base",children:"⚡"}),(0,r.jsxs)("span",{children:["Avg: ",P.avgExecutionTime.toFixed(2),"ms"]})]}),(0,r.jsxs)("div",{className:"flex items-center space-x-2",children:[r.jsx("span",{className:"font-semibold text-base",children:"\uD83D\uDCCA"}),(0,r.jsxs)("span",{children:["Success: ",P.successRate.toFixed(1),"%"]})]}),E>0&&(0,r.jsxs)("div",{className:"flex items-center space-x-2",children:[r.jsx("span",{className:"font-semibold text-base",children:"\uD83D\uDD52"}),(0,r.jsxs)("span",{children:["Last: ",E.toFixed(2),"ms"]})]})]})}),(0,r.jsxs)("div",{className:"flex flex-1 min-h-0",children:[(0,r.jsxs)("div",{className:"flex-1 relative flex flex-col min-h-0 h-full",ref:B,children:[r.jsx("div",{ref:_,className:"absolute left-0 top-0 w-16 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-mono text-right select-none border-r border-slate-200 dark:border-slate-700 z-10 overflow-hidden",style:{fontFamily:'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace',fontSize:`${p}px`,lineHeight:`${1.6*p}px`,height:`${Q}px`},children:Array.from({length:V},(e,t)=>r.jsx("div",{className:"line-number text-right text-slate-400 select-none pr-4 flex items-center justify-end",style:{height:`${1.6*p}px`,fontSize:`${p}px`,lineHeight:`${1.6*p}px`},children:t+1},t))}),r.jsx("textarea",{ref:U,value:l,onChange:e=>{i(e.target.value),requestAnimationFrame(()=>X())},onKeyDown:e=>{("Enter"===e.key||"Backspace"===e.key||"Delete"===e.key)&&requestAnimationFrame(()=>X()),e.ctrlKey&&"Enter"===e.key&&(e.preventDefault(),er())},onScroll:()=>{U.current&&_.current&&(_.current.scrollTop=U.current.scrollTop)},className:"w-full h-full font-mono resize-none border-0 outline-none bg-transparent placeholder-slate-400 dark:placeholder-slate-500",style:{fontSize:`${p}px`,fontFamily:'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace',lineHeight:`${1.6*p}px`,padding:"16px 16px 16px 80px",height:`${Q}px`,minHeight:"100%"},placeholder:`Enter your ${d} code here...`}),I&&L.map(e=>r.jsx("div",{className:"absolute w-0.5 h-6 bg-red-500 pointer-events-none animate-pulse",style:{left:`${8*e.cursor.ch+80}px`,top:`${e.cursor.line*(1.6*p)+16}px`},title:`${e.name}'s cursor`},e.id))]}),F&&["html","css","javascript"].includes(d)&&(0,r.jsxs)("div",{className:"w-96 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col",children:[r.jsx("div",{className:"px-4 py-3 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300",children:"\uD83D\uDC41️ Live Preview"}),r.jsx("iframe",{ref:Y,className:"w-full flex-1 border-0 bg-white",title:"Live Preview",sandbox:"allow-scripts allow-same-origin"})]})]}),j&&(0,r.jsxs)("div",{className:"border-t border-slate-200 dark:border-slate-700 flex-shrink-0",children:[(0,r.jsxs)("div",{className:"flex items-center justify-between px-4 py-3 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700",children:[r.jsx("span",{className:"text-sm font-semibold text-slate-700 dark:text-slate-300",children:"\uD83D\uDCE4 Output & Results"}),(0,r.jsxs)("div",{className:"flex space-x-2",children:[r.jsx("button",{onClick:()=>{y([])},className:"px-3 py-1 text-xs bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 transition-colors duration-200",children:"Clear"}),r.jsx("button",{onClick:()=>y([]),className:"px-3 py-1 text-xs bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 transition-colors duration-200",children:"Clear History"})]})]}),r.jsx("div",{ref:q,className:"max-h-64 overflow-y-auto p-4 bg-slate-900 text-emerald-400 font-mono text-sm",children:0===D.length?(0,r.jsxs)("div",{className:"text-slate-500 text-center py-8",children:[r.jsx("div",{className:"text-4xl mb-2",children:"\uD83D\uDE80"}),r.jsx("div",{className:"text-slate-400",children:"No output yet. Run your code to see results here."})]}):D.map((e,t)=>(0,r.jsxs)("div",{className:"mb-4 p-4 bg-slate-800 rounded-lg border border-slate-700",children:[(0,r.jsxs)("div",{className:"flex items-center justify-between mb-3 text-xs text-slate-400",children:[(0,r.jsxs)("span",{className:"flex items-center space-x-2",children:[r.jsx("span",{children:"\uD83D\uDC64"}),r.jsx("span",{children:e.userId})]}),(0,r.jsxs)("span",{className:"flex items-center space-x-2",children:[r.jsx("span",{children:"\uD83D\uDD52"}),r.jsx("span",{children:new Date(e.timestamp).toLocaleTimeString()})]}),(0,r.jsxs)("span",{className:"flex items-center space-x-2",children:[r.jsx("span",{children:"⚡"}),(0,r.jsxs)("span",{children:[e.executionTime.toFixed(2),"ms"]})]})]}),e.error?(0,r.jsxs)("div",{className:"text-red-400 bg-red-900/20 p-3 rounded border border-red-800",children:[r.jsx("span",{className:"font-medium",children:"❌ Error:"})," ",e.error]}):r.jsx("div",{className:"whitespace-pre-wrap bg-slate-700 p-3 rounded border border-slate-600",children:e.output})]},t))})]}),r.jsx("div",{className:"px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex-shrink-0",children:(0,r.jsxs)("div",{className:"flex items-center justify-between",children:[(0,r.jsxs)("div",{className:"flex space-x-2",children:[r.jsx("button",{onClick:()=>i(K[d]||""),className:"px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 font-medium shadow-sm",children:"\uD83D\uDCCB Load Template"}),r.jsx("button",{onClick:()=>{let e=l.replace(/\s+/g," ").replace(/\s*{\s*/g," {\n  ").replace(/\s*}\s*/g,"\n}").replace(/\s*;\s*/g,";\n  ").replace(/\n\s*\n/g,"\n").trim();i(e),n.p.syncCodeEditor({code:e,language:d,theme:u,userId:o})},className:"px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm",children:"✨ Format Code"}),r.jsx("button",{onClick:()=>{i(""),n.p.syncCodeEditor({code:"",language:d,theme:u,userId:o})},className:"px-3 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 font-medium shadow-sm",children:"\uD83D\uDDD1️ Clear"})]}),(0,r.jsxs)("div",{className:"flex space-x-2",children:[r.jsx("button",{onClick:ei,className:"px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm",children:"\uD83D\uDCCB Copy"}),r.jsx("button",{onClick:()=>{let e=new Blob([l],{type:"text/plain"}),t=URL.createObjectURL(e),a=document.createElement("a");a.href=t,a.download=`code.${ed(d)}`,document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(t)},className:"px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm",children:"\uD83D\uDCBE Download"}),r.jsx("button",{onClick:()=>window.print(),className:"px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm",children:"\uD83D\uDDA8️ Print Code"})]})]})})]})}}};