
import React, { useRef, useState, useEffect } from 'react';
import { identifyComponentsFromImage } from '../services/geminiService';
import { IdentifiedComponent, SupportedLanguage } from '../types';

interface VisionScannerProps {
  language: SupportedLanguage;
}

const VisionScanner: React.FC<VisionScannerProps> = ({ language }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [components, setComponents] = useState<IdentifiedComponent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      setError("Unable to access camera. Please grant permission.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleScan = async () => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;

    setIsScanning(true);
    setComponents([]);
    
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      
      try {
        const results = await identifyComponentsFromImage(base64Image, language);
        setComponents(results);
      } catch (err) {
        setError("AI Analysis failed. Try again.");
      } finally {
        setIsScanning(false);
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 px-4 animate-fade-in-up">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-display font-black text-white mb-2">AI COMPONENT SCANNER</h1>
        <p className="text-gray-400 text-sm font-mono tracking-widest uppercase">Point camera at parts to identify</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Camera Viewport */}
        <div className="relative group">
          <div className="absolute -inset-2 bg-gradient-to-r from-electro-neon to-electro-purple rounded-[32px] blur opacity-20"></div>
          <div className="relative glass rounded-3xl overflow-hidden border border-white/10 shadow-2xl aspect-video bg-black">
            {error ? (
              <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                <p className="text-red-400 font-bold">{error}</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            )}
            
            {isScanning && (
              <div className="absolute inset-0 z-10 pointer-events-none">
                <div className="absolute left-0 right-0 h-0.5 bg-electro-neon shadow-[0_0_15px_#00f2ff] animate-scan"></div>
                <div className="absolute inset-0 bg-electro-neon/10 animate-pulse"></div>
              </div>
            )}

            <div className="absolute bottom-6 left-0 right-0 flex justify-center">
              <button
                onClick={handleScan}
                disabled={isScanning || !!error}
                className={`flex items-center space-x-3 px-8 py-4 rounded-2xl font-display font-black transition-all transform active:scale-95 ${
                  isScanning 
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                  : 'bg-white text-black hover:bg-electro-neon hover:shadow-[0_0_30px_rgba(0,242,255,0.4)]'
                }`}
              >
                {isScanning ? (
                   <>
                     <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                     <span>ANALYZING...</span>
                   </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>CAPTURE & IDENTIFY</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Identification List */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xs font-display font-black text-electro-neon tracking-widest uppercase">Identified Parts</h2>
            <span className="text-[10px] text-gray-500 font-mono">{components.length} Items Found</span>
          </div>
          
          <div className="flex-grow space-y-3 min-h-[300px]">
            {components.length === 0 && !isScanning && (
              <div className="h-full glass rounded-3xl border border-dashed border-white/10 flex flex-col items-center justify-center p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <p className="text-gray-500 text-sm font-medium">Scan components to see them listed here with beginner explanations.</p>
              </div>
            )}

            {components.map((comp, idx) => (
              <div 
                key={idx} 
                className="glass rounded-2xl border border-white/10 p-5 hover:border-electro-neon/30 transition-all hover:translate-x-1 group"
              >
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-xl bg-electro-neon/10 flex items-center justify-center mr-4 group-hover:bg-electro-neon/20 transition-colors">
                    <span className="text-electro-neon font-black text-xs">{idx + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-white font-bold text-sm tracking-wide">{comp.name}</h3>
                      {comp.value && (
                        <span className="px-2 py-0.5 rounded-full bg-electro-pink/20 text-electro-pink text-[10px] font-black uppercase">
                          {comp.value}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed">{comp.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisionScanner;
