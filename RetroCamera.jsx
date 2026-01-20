import React, { useState, useEffect } from 'react';
import { Camera, Zap, Image as ImageIcon } from 'lucide-react';

const RetroCamera = () => {
  const [mode, setMode] = useState('neon'); // sepia, neon, noir
  const [isFlashing, setIsFlashing] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [photoVisible, setPhotoVisible] = useState(false);

  // Filters configuration
  const filters = {
    sepia: "sepia(100%) contrast(1.2) brightness(0.9) saturate(1.5)",
    neon: "contrast(1.5) brightness(1.1) hue-rotate(-10deg) saturate(1.8)",
    noir: "grayscale(100%) contrast(1.5) brightness(0.8)"
  };

  const handleShutter = () => {
    if (isPrinting) return;

    // 1. Flash
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 200);

    // 2. Start Printing Animation
    setPhotoVisible(false); // Reset previous photo
    setTimeout(() => {
      setIsPrinting(true);
      setPhotoVisible(true);
    }, 300);

    // 3. Reset printing state after animation allows (5s total cycle)
    setTimeout(() => {
      setIsPrinting(false);
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center p-4 font-mono select-none overflow-hidden relative">
      
      {/* CSS Styles for animations */}
      <style>{`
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

        .shake-animation {
          animation: shake 2.5s infinite;
        }

        .pixelate {
          image-rendering: pixelated;
        }
      `}</style>

      {/* --- CAMERA BODY --- */}
      <div className="relative z-20 bg-gray-800 rounded-3xl p-6 shadow-2xl border-t-2 border-gray-700 w-full max-w-md">
        
        {/* Texture overlay */}
        <div className="absolute inset-0 bg-black opacity-10 pointer-events-none rounded-3xl" 
             style={{ backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)', backgroundSize: '4px 4px' }}></div>

        {/* Top Branding Area */}
        <div className="flex justify-between items-center mb-6 relative z-10">
          <div className="flex items-center gap-2">
            <Camera className="text-gray-400" size={24} />
            <span className="text-gray-300 font-bold tracking-widest text-lg">INSTA-CAM 9000</span>
          </div>
          <div className="flex gap-1">
             {/* Fake LED indicators */}
            <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
            <div className={`w-3 h-3 rounded-full transition-colors duration-200 ${isFlashing ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-red-900'}`}></div>
          </div>
        </div>

        {/* --- VIEWFINDER --- */}
        <div className="relative bg-black rounded-lg border-4 border-gray-900 shadow-inner overflow-hidden mb-6 aspect-video group">
          
          {/* Flash Effect Overlay */}
          <div className={`absolute inset-0 z-50 bg-white pointer-events-none transition-opacity duration-100 ${isFlashing ? 'opacity-100' : 'opacity-0'}`}></div>

          {/* Grid Lines */}
          <div className="absolute inset-0 z-20 opacity-30 pointer-events-none">
            <div className="w-full h-1/3 border-b border-white"></div>
            <div className="w-full h-1/3 top-1/3 absolute border-b border-white"></div>
            <div className="h-full w-1/3 border-r border-white absolute top-0 left-0"></div>
            <div className="h-full w-1/3 border-r border-white absolute top-0 right-1/3"></div>
          </div>

          {/* REC Indicator */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2 animate-pulse">
            <div className="w-2 h-2 rounded-full bg-red-600"></div>
            <span className="text-red-600 text-xs font-bold">LIVE</span>
          </div>

          {/* Mode Indicator Text */}
          <div className="absolute bottom-4 left-4 z-20 text-yellow-400 text-xs font-bold drop-shadow-md">
            MODE: {mode.toUpperCase()}
          </div>

          {/* The Live Image (Simulated) */}
          <div className="w-[110%] h-[110%] -ml-[5%] -mt-[5%] shake-animation">
            <img 
              src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2613&auto=format&fit=crop" 
              alt="City View" 
              className="w-full h-full object-cover pixelate transition-all duration-500"
              style={{ filter: filters[mode] }}
            />
          </div>
        </div>

        {/* --- CONTROLS AREA --- */}
        <div className="grid grid-cols-3 gap-4 mb-8 relative z-10">
          <button 
            onClick={() => setMode('sepia')}
            className={`py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 ${mode === 'sepia' ? 'bg-amber-700 border-amber-900 text-amber-100' : 'bg-gray-700 border-gray-900 text-gray-400'}`}
          >
            SEPIA '80s
          </button>
          <button 
            onClick={() => setMode('neon')}
            className={`py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 ${mode === 'neon' ? 'bg-purple-600 border-purple-900 text-purple-100' : 'bg-gray-700 border-gray-900 text-gray-400'}`}
          >
            NEON '90s
          </button>
          <button 
            onClick={() => setMode('noir')}
            className={`py-3 rounded-lg text-xs font-bold border-b-4 transition-all active:border-b-0 active:translate-y-1 ${mode === 'noir' ? 'bg-stone-600 border-stone-800 text-stone-100' : 'bg-gray-700 border-gray-900 text-gray-400'}`}
          >
            NOIR '50s
          </button>
        </div>

        {/* --- SHUTTER BUTTON --- */}
        <div className="flex justify-center relative z-10">
          <button 
            onClick={handleShutter}
            disabled={isPrinting}
            className={`
              relative w-20 h-20 rounded-full bg-red-600 border-4 border-gray-300 shadow-[0_0_15px_rgba(220,38,38,0.5)] 
              flex items-center justify-center transition-all duration-100
              ${isPrinting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-500 active:scale-95 active:shadow-none'}
            `}
          >
            <div className="w-16 h-16 rounded-full border-2 border-red-800 bg-gradient-to-br from-red-500 to-red-700"></div>
          </button>
        </div>

        {/* Film Slot Visual */}
        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-48 h-3 bg-black rounded-b-xl z-30 border-t border-gray-700"></div>
      </div>

      {/* --- THE PRINTED PHOTO --- */}
      {/* This element sits visibly behind the camera (z-10) but animates downwards */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-64 z-10 pointer-events-none">
        {photoVisible && (
          <div 
            className="bg-white p-3 pb-8 shadow-xl rotate-2 origin-top"
            style={{ 
              animation: 'slideOut 1.5s cubic-bezier(0.25, 1, 0.5, 1) forwards',
              marginTop: '180px' // Starting position relative to camera body center
            }}
          >
            <div className="relative bg-black w-full aspect-square overflow-hidden">
              {/* Actual Image */}
              <img 
                src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2613&auto=format&fit=crop" 
                alt="Developed Print" 
                className="w-full h-full object-cover"
                style={{ filter: filters[mode] }}
              />
              
              {/* Developing Overlay (Fades from black to transparent) */}
              <div 
                className="absolute inset-0 bg-black z-10"
                style={{ animation: 'develop 3s ease-in-out forwards', animationDelay: '1.5s' }}
              ></div>
            </div>
            
            {/* Handwriting */}
            <div className="mt-4 text-center">
              <p className="font-handwriting text-gray-500 text-sm rotate-1 font-serif italic">
                {new Date().toLocaleDateString()} • {mode}
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default RetroCamera;