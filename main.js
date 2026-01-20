const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RetroCamera</title>
  <style>
    @keyframes shake {
      0% { transform: translate(1px, 1px) rotate(0deg); }
      10% { transform: translate(-1px, -2px) rotate(-1deg); }
      20% { transform: translate(-3px, 0px) rotate(1deg); }
      30% { transform: translate(3px, 2px) rotate(0deg); }
      40% { transform: translate(1px, -1px) rotate(1deg); }
      50% { transform: translate(-1px, 2px) rotate(-1deg); }
      60% { transform: translate(-3px, 1px) rotate(0deg); }
      70% { transform: translate(3px, 1px) rotate(-1deg); }
      80% { transform: translate(-1px, -1px) rotate(1deg); }
      90% { transform: translate(1px, 2px) rotate(0deg); }
      100% { transform: translate(1px, -2px) rotate(-1deg); }
    }
    
    @keyframes slideOut {
      0% { transform: translateY(-100%); }
      100% { transform: translateY(20%); }
    }

    @keyframes develop {
      0% { background-color: #1a1a1a; opacity: 1; }
      100% { background-color: transparent; opacity: 0; }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      33% { transform: translateY(-10px) rotate(2deg); }
      66% { transform: translateY(-5px) rotate(-2deg); }
    }

    @keyframes glow {
      0%, 100% { box-shadow: 0 0 30px rgba(168, 85, 247, 0.4), 0 0 60px rgba(192, 132, 252, 0.3); }
      50% { box-shadow: 0 0 60px rgba(168, 85, 247, 0.7), 0 0 120px rgba(192, 132, 252, 0.5); }
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    @keyframes neonPulse {
      0%, 100% { filter: drop-shadow(0 0 5px currentColor) drop-shadow(0 0 10px currentColor); }
      50% { filter: drop-shadow(0 0 10px currentColor) drop-shadow(0 0 20px currentColor) drop-shadow(0 0 30px currentColor); }
    }

    @keyframes borderGlow {
      0%, 100% { border-color: rgba(139, 92, 246, 0.6); }
      50% { border-color: rgba(168, 85, 247, 1); }
    }

    .shake-animation {
      animation: shake 2.5s infinite;
    }

    .pixelate {
      image-rendering: pixelated;
    }
  </style>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      background: linear-gradient(135deg, #1a0b2e 0%, #2d1b4e 25%, #3d2463 50%, #4a2c6f 75%, #5a3d7a 100%);
      background-size: 400% 400%;
      animation: gradientShift 15s ease infinite;
      margin: 0;
      padding: 0;
      font-family: 'Courier New', monospace;
      min-height: 100vh;
      overflow-x: hidden;
      position: relative;
    }

    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: 
        radial-gradient(circle at 20% 50%, rgba(138, 43, 226, 0.15) 0%, transparent 50%),
        radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.15) 0%, transparent 50%),
        radial-gradient(circle at 40% 20%, rgba(168, 85, 247, 0.12) 0%, transparent 50%);
      pointer-events: none;
      z-index: 0;
    }
    
    .min-h-screen {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    
    .bg-stone-900 {
      background-color: #1c1917;
    }
    
    .font-mono {
      font-family: 'Courier New', monospace;
    }
    
    .select-none {
      user-select: none;
    }
    
    #camera-body {
      max-width: 32rem;
      width: 100%;
      background: linear-gradient(145deg, rgba(93, 63, 137, 0.85), rgba(74, 44, 111, 0.85));
      backdrop-filter: blur(30px) saturate(200%);
      -webkit-backdrop-filter: blur(30px) saturate(200%);
      border-radius: 2rem;
      padding: 2rem;
      box-shadow: 
        0 20px 60px 0 rgba(138, 43, 226, 0.4),
        0 0 80px rgba(147, 51, 234, 0.35),
        0 0 120px rgba(168, 85, 247, 0.25),
        inset 0 2px 0 rgba(255, 255, 255, 0.2),
        inset 0 -2px 0 rgba(0, 0, 0, 0.3);
      border: 2px solid rgba(168, 85, 247, 0.3);
      position: relative;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      animation: float 6s ease-in-out infinite;
    }
    
    #camera-body::before {
      content: '';
      position: absolute;
      inset: -3px;
      border-radius: 2rem;
      background: linear-gradient(45deg, #8b5cf6, #a855f7, #c084fc, #8b5cf6);
      background-size: 300% 300%;
      animation: gradientShift 4s ease infinite;
      opacity: 0.5;
      transition: opacity 0.4s ease;
      z-index: -1;
      filter: blur(15px);
    }
    
    #camera-body:hover {
      transform: translateY(-12px) scale(1.03);
      box-shadow: 
        0 30px 80px 0 rgba(138, 43, 226, 0.6),
        0 0 100px rgba(147, 51, 234, 0.5),
        0 0 150px rgba(168, 85, 247, 0.4),
        inset 0 2px 0 rgba(255, 255, 255, 0.25),
        inset 0 -2px 0 rgba(0, 0, 0, 0.4);
    }

    #camera-body:hover::before {
      opacity: 0.8;
    }
    
    .text-gray-300 {
      color: #d1d5db;
    }
    
    .text-gray-400 {
      color: #9ca3af;
    }
    
    .tracking-widest {
      letter-spacing: 0.15em;
    }
    
    .gap-1 { gap: 0.25rem; }
    .gap-2 { gap: 0.5rem; }
    .gap-4 { gap: 1rem; }
    
    .flex { display: flex; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-center { justify-content: center; }
    
    .relative { position: relative; }
    .absolute { position: absolute; }
    .inset-0 { inset: 0; }
    
    .z-10 { z-index: 10; }
    .z-20 { z-index: 20; }
    .z-30 { z-index: 30; }
    .z-50 { z-index: 50; }
    
    .pointer-events-none { pointer-events: none; }
    
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mt-4 { margin-top: 1rem; }
    
    .w-3 { width: 0.75rem; }
    .h-3 { height: 0.75rem; }
    .w-2 { width: 0.5rem; }
    .h-2 { height: 0.5rem; }
    .w-16 { width: 4rem; }
    .h-16 { height: 4rem; }
    .w-20 { width: 5rem; }
    .h-20 { height: 5rem; }
    .w-full { width: 100%; }
    .h-full { height: 100%; }
    .w-48 { width: 12rem; }
    
    .rounded-full { border-radius: 9999px; }
    .rounded-lg { border-radius: 0.5rem; }
    .rounded-3xl { border-radius: 1.5rem; }
    .rounded-b-xl { border-radius: 0 0 0.75rem 0.75rem; }
    
    .bg-green-500 { background-color: #22c55e; }
    .bg-red-900 { background-color: #7f1d1d; }
    .bg-red-600 { background-color: #dc2626; }
    .bg-red-500 { background-color: #ef4444; }
    .bg-red-700 { background-color: #b91c1c; }
    .bg-red-800 { background-color: #991b1b; }
    .bg-black { background-color: #000; }
    .bg-gray-300 { background-color: #d1d5db; }
    .bg-gray-700 { background-color: #374151; }
    .bg-gray-900 { background-color: #111827; }
    .bg-amber-700 { background-color: #b45309; }
    .bg-purple-600 { background-color: #9333ea; }
    .bg-stone-600 { background-color: #57534e; }
    
    .border-white { border-color: #fff; }
    .border-gray-700 { border-color: #374151; }
    .border-gray-900 { border-color: #111827; }
    .border-amber-900 { border-color: #78350f; }
    .border-purple-900 { border-color: #581c87; }
    .border-stone-800 { border-color: #292524; }
    
    .text-amber-100 { color: #fef3c7; }
    .text-purple-100 { color: #f3e8ff; }
    .text-stone-100 { color: #f5f5f4; }
    .text-red-600 { color: #dc2626; }
    .text-yellow-400 { color: #facc15; }
    
    .border-b { border-bottom-width: 1px; }
    .border-r { border-right-width: 1px; }
    .border-t { border-top-width: 1px; }
    .border-t-2 { border-top-width: 2px; }
    .border-2 { border-width: 2px; }
    .border-4 { border-width: 4px; }
    .border-b-4 { border-bottom-width: 4px; }
    
    .border { border-width: 1px; }
    .border-solid { border-style: solid; }
    
    .opacity-10 { opacity: 0.1; }
    .opacity-30 { opacity: 0.3; }
    
    .shadow-inner { box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06); }
    .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); }
    .shadow-xl { box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); }
    .drop-shadow-md { filter: drop-shadow(0 4px 3px rgba(0, 0, 0, 0.07)); }
    
    .overflow-hidden { overflow: hidden; }
    
    .aspect-video { aspect-ratio: 16/9; }
    
    .grid { display: grid; }
    .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    
    .transition-all { transition: all 0.15s ease; }
    .duration-100 { transition-duration: 100ms; }
    .duration-200 { transition-duration: 200ms; }
    .duration-500 { transition-duration: 500ms; }
    
    .animate-pulse {
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: .5; }
    }
    
    .transform { transform: translateZ(0); }
    .-translate-x-1\/2 { transform: translateX(-50%); }
    .left-1\/2 { left: 50%; }
    .-bottom-1 { bottom: -0.25rem; }
    
    .top-4 { top: 1rem; }
    .right-4 { right: 1rem; }
    .bottom-4 { bottom: 1rem; }
    .left-4 { left: 1rem; }
    
    .text-xs { font-size: 0.75rem; line-height: 1rem; }
    .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
    .text-lg { font-size: 1.125rem; line-height: 1.75rem; }
    
    .font-bold { font-weight: 700; }
    
    .object-cover { object-fit: cover; }
    
    button {
      cursor: pointer;
      border: none;
      outline: none;
    }
    
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    button:hover:not(:disabled) {
      filter: brightness(1.2) saturate(1.2);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(168, 85, 247, 0.5);
    }
    
    button:active:not(:disabled) {
      transform: translateY(4px);
      border-bottom-width: 0;
    }
    
    .py-3 {
      padding-top: 0.75rem;
      padding-bottom: 0.75rem;
    }
    
    .bg-gradient-to-br {
      background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
    }
    
    .from-red-500 { --tw-gradient-from: #ef4444; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgba(239, 68, 68, 0)); }
    .to-red-700 { --tw-gradient-to: #b91c1c; }
    
    /* Mobile Responsive Styles */
    @media (max-width: 640px) {
      #camera-body {
        max-width: 95vw;
        padding: 1.25rem;
        border-radius: 1.25rem;
      }
      
      .text-lg {
        font-size: 0.95rem;
      }
      
      .text-xs {
        font-size: 0.7rem;
      }
      
      .py-3 {
        padding-top: 0.6rem;
        padding-bottom: 0.6rem;
      }
      
      .w-20 {
        width: 4.5rem;
      }
      
      .h-20 {
        height: 4.5rem;
      }
      
      .w-16 {
        width: 3.5rem;
      }
      
      .h-16 {
        height: 3.5rem;
      }
      
      .gap-4 {
        gap: 0.75rem;
      }
      
      .mb-6 {
        margin-bottom: 1.25rem;
      }
      
      .mb-8 {
        margin-bottom: 1.5rem;
      }
    }
    
    /* Tablet Responsive Styles */
    @media (min-width: 641px) and (max-width: 1024px) {
      #camera-body {
        max-width: 85vw;
        padding: 1.75rem;
      }
    }
    
    /* Large Screen Enhancements */
    @media (min-width: 1025px) {
      #camera-body {
        max-width: 36rem;
      }
    }
    
    /* Touch Device Improvements */
    @media (hover: none) and (pointer: coarse) {
      button {
        min-height: 44px;
        min-width: 44px;
      }
      
      #viewfinder {
        -webkit-tap-highlight-color: rgba(99, 102, 241, 0.2);
      }
    }
    
    /* High DPI Display Optimization */
    @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
      #camera-img {
        image-rendering: -webkit-optimize-contrast;
      }
    }
    
    /* Dark Mode Support */
    @media (prefers-color-scheme: dark) {
      body {
        background: linear-gradient(135deg, #000000 0%, #0f0f0f 50%, #1a1a1a 100%);
      }
    }
    
    /* Reduced Motion Support */
    @media (prefers-reduced-motion: reduce) {
      * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
      
      .shake-animation {
        animation: none !important;
      }
    }
    
    /* Print Styles */
    @media print {
      body {
        background: white;
      }
      
      #camera-body {
        box-shadow: none;
        border: 1px solid #000;
      }
    }
  </style>
</head>
<body>
  <div class="min-h-screen bg-stone-900 flex flex-col items-center justify-center p-4 font-mono select-none overflow-hidden relative">
    <div id="camera-body" class="relative z-20 bg-gray-800 rounded-3xl p-6 shadow-2xl border-t-2 border-gray-700 w-full max-w-md">
      <div class="absolute inset-0 bg-black opacity-10 pointer-events-none rounded-3xl" style="background-image: radial-gradient(circle, #333 1px, transparent 1px); background-size: 4px 4px;"></div>
      <div class="flex justify-between items-center mb-6 relative z-10">
        <div class="flex items-center gap-2">
          <svg class="text-gray-400" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          <span class="text-gray-300 font-bold tracking-widest text-lg">INSTA-CAM 9000</span>
        </div>
        <div class="flex gap-1">
          <div class="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" style="box-shadow: 0 0 15px #22c55e, 0 0 30px #22c55e;"></div>
          <div class="w-3 h-3 rounded-full bg-red-900"></div>
        </div>
      </div>
      <div id="viewfinder" class="relative bg-black rounded-lg border-4 border-gray-900 shadow-inner overflow-hidden mb-6 aspect-video group" style="cursor: pointer; box-shadow: 0 0 40px rgba(168, 85, 247, 0.5), 0 0 60px rgba(192, 132, 252, 0.3), inset 0 0 30px rgba(0, 0, 0, 0.9); transition: all 0.3s ease; border: 4px solid; border-image: linear-gradient(45deg, #8b5cf6, #a855f7, #c084fc, #8b5cf6) 1; animation: borderGlow 3s ease-in-out infinite;">
        <div class="absolute inset-0 z-20 opacity-30 pointer-events-none">
          <div class="w-full h-1/3 border-b border-white"></div>
          <div class="w-full h-1/3 top-1/3 absolute border-b border-white"></div>
          <div class="h-full w-1/3 border-r border-white absolute top-0 left-0"></div>
          <div class="h-full w-1/3 border-r border-white absolute top-0 right-1/3"></div>
        </div>
        <div class="absolute top-4 right-4 z-20 flex items-center gap-2 animate-pulse" style="animation: neonPulse 2s ease-in-out infinite;">
          <div class="w-2 h-2 rounded-full bg-red-600" style="box-shadow: 0 0 10px #dc2626, 0 0 20px #dc2626, 0 0 30px #dc2626;"></div>
          <span class="text-red-600 text-xs font-bold" style="text-shadow: 0 0 10px #dc2626, 0 0 20px #dc2626;">LIVE</span>
        </div>
        <div class="absolute bottom-4 left-4 z-20 text-yellow-400 text-xs font-bold drop-shadow-md" id="mode-text" style="text-shadow: 0 0 10px #facc15, 0 0 20px #facc15; animation: neonPulse 3s ease-in-out infinite;">
          MODE: NEON '90s
        </div>
        <div class="w-[110%] h-[110%] -ml-[5%] -mt-[5%] shake-animation">
          <img id="camera-img" src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2613&auto=format&fit=crop" alt="City View" class="w-full h-full object-cover pixelate transition-all duration-500" style="filter: contrast(1.5) brightness(1.1) hue-rotate(-10deg) saturate(1.8);" />
        </div>
      </div>
      <div class="grid grid-cols-3 gap-4 mb-8 relative z-10" style="perspective: 1000px;">
        <button id="sepia-btn" class="py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-gray-700 border-gray-900 text-gray-400">SEPIA '80s</button>
        <button id="neon-btn" class="py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-purple-600 border-purple-900 text-purple-100">NEON '90s</button>
        <button id="noir-btn" class="py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-gray-700 border-gray-900 text-gray-400">NOIR '50s</button>
      </div>
      <div class="flex justify-center relative z-10">
        <button id="shutter-btn" class="relative w-20 h-20 rounded-full bg-red-600 border-4 border-gray-300 flex items-center justify-center transition-all duration-100 hover:bg-red-500 active:scale-95" style="box-shadow: 0 0 40px rgba(239, 68, 68, 0.7), 0 0 80px rgba(239, 68, 68, 0.5), 0 10px 25px rgba(0, 0, 0, 0.4); animation: glow 2s ease-in-out infinite;">
          <div class="w-16 h-16 rounded-full border-2 border-red-800 bg-gradient-to-br from-red-500 to-red-700" style="box-shadow: inset 0 3px 10px rgba(255, 255, 255, 0.4), inset 0 -3px 10px rgba(0, 0, 0, 0.6);"></div>
        </button>
      </div>
      <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-48 h-3 bg-black rounded-b-xl z-30 border-t border-gray-700"></div>
    </div>
  </div>
  <input type="file" id="file-input" accept="image/*" style="display: none;" />
  <script>
    const img = document.getElementById('camera-img');
    const modeText = document.getElementById('mode-text');
    const sepiaBtn = document.getElementById('sepia-btn');
    const neonBtn = document.getElementById('neon-btn');
    const noirBtn = document.getElementById('noir-btn');
    const shutterBtn = document.getElementById('shutter-btn');
    const fileInput = document.getElementById('file-input');
    const viewfinder = document.getElementById('viewfinder');

    const filters = {
      sepia: "sepia(100%) contrast(1.2) brightness(0.9) saturate(1.5)",
      neon: "contrast(1.5) brightness(1.1) hue-rotate(-10deg) saturate(1.8)",
      noir: "grayscale(100%) contrast(1.5) brightness(0.8)"
    };

    let currentMode = 'neon';

    function setMode(mode) {
      currentMode = mode;
      img.style.filter = filters[mode];
      modeText.textContent = 'MODE: ' + mode.toUpperCase() + ' \\'90s';
      if (mode === 'sepia') modeText.textContent = 'MODE: SEPIA \\'80s';
      if (mode === 'noir') modeText.textContent = 'MODE: NOIR \\'50s';
      sepiaBtn.className = mode === 'sepia' ? 'py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-amber-700 border-amber-900 text-amber-100' : 'py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-gray-700 border-gray-900 text-gray-400';
      neonBtn.className = mode === 'neon' ? 'py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-purple-600 border-purple-900 text-purple-100' : 'py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-gray-700 border-gray-900 text-gray-400';
      noirBtn.className = mode === 'noir' ? 'py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-stone-600 border-stone-800 text-stone-100' : 'py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 bg-gray-700 border-gray-900 text-gray-400';
    }

    sepiaBtn.onclick = () => setMode('sepia');
    neonBtn.onclick = () => setMode('neon');
    noirBtn.onclick = () => setMode('noir');

    viewfinder.onclick = () => fileInput.click();

    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    };

    shutterBtn.onclick = () => {
      const flash = document.createElement('div');
      flash.style.position = 'fixed';
      flash.style.inset = '0';
      flash.style.background = 'white';
      flash.style.opacity = '1';
      flash.style.pointerEvents = 'none';
      flash.style.zIndex = '1000';
      document.body.appendChild(flash);
      setTimeout(() => {
        flash.style.opacity = '0';
        setTimeout(() => document.body.removeChild(flash), 200);
      }, 200);

      // Capture and download the image
      setTimeout(() => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const image = new Image();
        image.crossOrigin = 'anonymous';
        
        image.onload = () => {
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          
          // Draw image
          ctx.drawImage(image, 0, 0);
          
          // Apply current filter
          ctx.filter = filters[currentMode];
          ctx.drawImage(canvas, 0, 0);
          
          // Convert to blob and download
          canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'retro-camera-' + currentMode + '-' + Date.now() + '.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }, 'image/png');
        };
        
        image.src = img.src;
      }, 300);
    };
  </script>
</body>
</html>
    `);
  } else {
    let filePath = path.join(__dirname, req.url);
    let ext = path.extname(filePath);
    let contentType = 'text/html';

    switch (ext) {
      case '.css':
        contentType = 'text/css';
        break;
      case '.js':
        contentType = 'text/javascript';
        break;
      case '.json':
        contentType = 'application/json';
        break;
      case '.png':
        contentType = 'image/png';
        break;
      case '.jpg':
        contentType = 'image/jpeg';
        break;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      }
    });
  }
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});