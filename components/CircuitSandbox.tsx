
import React, { useState, useRef, useEffect } from 'react';
import { validateCircuit } from '../services/geminiService';
import { CircuitElement, SimulationResult, SupportedLanguage } from '../types';

interface CircuitSandboxProps {
  language: SupportedLanguage;
}

const COMPONENT_TYPES = [
  { type: 'led', label: 'LED', color: '#ff0000', icon: '💡', description: 'Light Emitting Diode. Needs a resistor!' },
  { type: 'resistor', label: 'Resistor', color: '#8b4513', icon: '〰️', description: 'Limits current flow to protect other parts.' },
  { type: 'battery', label: 'Battery', color: '#333', icon: '🔋', description: 'Power source for your circuit.' },
  { type: 'microcontroller', label: 'Arduino', color: '#008184', icon: '🧠', description: 'The brain of your project.' },
  { type: 'fuse', label: 'Fuse', color: '#e2e8f0', icon: '🔌', description: 'Breaks the circuit if current is too high.' },
  { type: 'thermistor', label: 'PTC Thermistor', color: '#3b82f6', icon: '🌡️', description: 'Resets itself after a fault is cleared.' },
];

const CircuitSandbox: React.FC<CircuitSandboxProps> = ({ language }) => {
  const [elements, setElements] = useState<CircuitElement[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [showPuff, setShowPuff] = useState(false);
  const breadboardRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (e: React.DragEvent, type: any) => {
    e.dataTransfer.setData('type', type.type);
    e.dataTransfer.setData('label', type.label);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!breadboardRef.current) return;
    
    const rect = breadboardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const type = e.dataTransfer.getData('type') as any;
    
    if (type) {
      const newEl: CircuitElement = {
        id: Math.random().toString(36).substr(2, 9),
        type,
        x,
        y,
        connectedTo: []
      };
      setElements([...elements, newEl]);
    }
  };

  const handleSimulate = async () => {
    if (elements.length === 0) return;
    
    setIsSimulating(true);
    setSimResult(null);
    setShowPuff(false);

    const description = elements.map(el => `${el.type} at ${Math.round(el.x)},${Math.round(el.y)}`).join(', ');
    
    try {
      const result = await validateCircuit(description, language);
      setSimResult(result);
      if (result.status === 'fail') {
        setShowPuff(true);
        setTimeout(() => setShowPuff(false), 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  const clearSandbox = () => {
    setElements([]);
    setSimResult(null);
    setShowPuff(false);
  };

  return (
    <div className="w-full max-w-7xl mx-auto mt-8 px-6 animate-fade-in-up pb-24">
      <div className="flex flex-col xl:flex-row gap-8">
        
        {/* Tool Palette & Guide */}
        <div className="xl:w-80 space-y-6 shrink-0">
          <div className="glass rounded-2xl p-6 border-white/10">
            <h3 className="text-xs font-display font-black text-electro-neon tracking-widest uppercase mb-4">Inventory</h3>
            <div className="grid grid-cols-2 xl:grid-cols-1 gap-3">
              {COMPONENT_TYPES.map((comp) => (
                <div
                  key={comp.type}
                  draggable
                  onDragStart={(e) => handleDragStart(e, comp)}
                  className="p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 cursor-grab active:cursor-grabbing transition-all flex items-center space-x-3 group relative"
                >
                  <span className="text-2xl group-hover:scale-125 transition-transform">{comp.icon}</span>
                  <div>
                    <span className="text-xs font-bold text-gray-300 block">{comp.label}</span>
                    <span className="text-[8px] text-gray-500 uppercase font-mono tracking-tighter">Drag to board</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 border-white/10 bg-electro-pink/5">
            <h3 className="text-xs font-display font-black text-electro-pink tracking-widest uppercase mb-4 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Protection Guide
            </h3>
            <div className="space-y-4">
              <div className="border-l-2 border-electro-neon pl-3 py-1">
                <h4 className="text-[10px] font-black text-white uppercase tracking-wider mb-1">Standard Fuses</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed text-xs">The Sacrificial Lamb. Placement: In series with battery positive.</p>
              </div>
              <div className="border-l-2 border-electro-purple pl-3 py-1">
                <h4 className="text-[10px] font-black text-white uppercase tracking-wider mb-1">PTC Thermistors</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed text-xs">Self-Healing Fuses. Resets automatically after cool down.</p>
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-6 border-white/10">
            <h3 className="text-xs font-display font-black text-white tracking-widest uppercase mb-4">Operations</h3>
            <div className="space-y-3">
              <button
                onClick={handleSimulate}
                disabled={isSimulating || elements.length === 0}
                className="w-full py-4 rounded-xl bg-electro-neon text-black font-black text-xs tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(0,242,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed uppercase"
              >
                {isSimulating ? 'Simulating...' : 'Power On'}
              </button>
              <button
                onClick={clearSandbox}
                className="w-full py-4 rounded-xl bg-white/5 border border-white/10 text-white font-black text-xs tracking-widest hover:bg-white/10 transition-all uppercase"
              >
                Wipe Board
              </button>
            </div>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="glass rounded-[40px] border border-white/10 overflow-hidden shadow-2xl relative min-h-[600px] bg-[#2d3748] p-10 cursor-crosshair"
               onDragOver={(e) => e.preventDefault()}
               onDrop={handleDrop}
               ref={breadboardRef}
          >
            {/* Breadboard Grid Background */}
            <div className="absolute inset-0 grid grid-cols-[repeat(60,minmax(20px,1fr))] grid-rows-[repeat(20,minmax(20px,1fr))] gap-2 p-10 opacity-20 pointer-events-none">
              {Array.from({ length: 1200 }).map((_, i) => (
                <div key={i} className="breadboard-hole"></div>
              ))}
            </div>

            {/* Circuit Elements */}
            {elements.map((el) => (
              <div
                key={el.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-20"
                style={{ left: el.x, top: el.y }}
              >
                <div className={`p-3 rounded-xl border-2 shadow-lg transition-all group-hover:scale-110 ${
                  el.type === 'led' ? 'bg-red-500/20 border-red-500 text-red-500 shadow-red-500/20' :
                  el.type === 'resistor' ? 'bg-orange-900/40 border-orange-700 text-orange-400 shadow-orange-700/20' :
                  el.type === 'battery' ? 'bg-gray-800 border-gray-600 text-white shadow-white/10' :
                  el.type === 'fuse' ? 'bg-slate-100/10 border-slate-400 text-slate-100' :
                  el.type === 'thermistor' ? 'bg-blue-500/20 border-blue-400 text-blue-300' :
                  'bg-teal-900/40 border-teal-500 text-teal-400 shadow-teal-500/20'
                }`}>
                  <span className="text-3xl">
                    {COMPONENT_TYPES.find(c => c.type === el.type)?.icon}
                  </span>
                </div>
              </div>
            ))}

            {/* Virtual Puff of Smoke */}
            {showPuff && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                <div className="w-40 h-40 bg-gray-400 rounded-full animate-puff blur-2xl opacity-80"></div>
                <div className="absolute text-electro-pink font-display font-black text-6xl animate-pulse drop-shadow-[0_0_30px_#ff00d9]">
                  SHORT! 💥
                </div>
              </div>
            )}

            {!elements.length && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-40">
                <div className="w-20 h-20 rounded-full border-4 border-dashed border-white/20 mb-4 animate-pulse-slow"></div>
                <p className="font-display font-bold text-white tracking-[0.3em] uppercase">Drag Components Here</p>
              </div>
            )}
          </div>

          {/* Simulation Feedback Panel */}
          {simResult && (
            <div className={`glass rounded-3xl border p-8 animate-fade-in-up shadow-2xl ${
              simResult.status === 'success' ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'
            }`}>
              <div className="flex items-start space-x-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                  simResult.status === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}>
                  <span className="text-3xl">
                    {simResult.status === 'success' ? '✨' : '💥'}
                  </span>
                </div>
                <div>
                  <h2 className={`text-xl font-display font-black mb-2 tracking-wide ${
                    simResult.status === 'success' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {simResult.message}
                  </h2>
                  <p className="text-gray-300 leading-relaxed font-light italic">
                    {simResult.explanation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CircuitSandbox;
