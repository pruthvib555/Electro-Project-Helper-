
import React, { useState, useEffect, useRef } from 'react';
import { SupportedLanguage, ProjectSettings } from '../types';
import ProSettingsPanel from './ProSettingsPanel';

interface ProjectInputProps {
  onAnalyze: (description: string, settings?: ProjectSettings) => void;
  isLoading: boolean;
  language: SupportedLanguage;
}

const ProjectInput: React.FC<ProjectInputProps> = ({ onAnalyze, isLoading, language }) => {
  const [input, setInput] = useState('');
  const [loadingStep, setLoadingStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [showProSettings, setShowProSettings] = useState(false);
  const [settings, setSettings] = useState<ProjectSettings>({
    reliability: 'hobby',
    optimization: 'cost',
    vendorPreference: 'any',
    batchSize: 1
  });
  
  const recognitionRef = useRef<any>(null);

  const loadingMessages = [
    "Searching the market for parts...",
    "Comparing prices across vendors...",
    "Finding technical datasheets...",
    "Optimizing your component list...",
    "Checking local availability...",
    "Calculating total project cost...",
    "Finalizing your shopping list..."
  ];

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 1500); // Shortened from 2500ms
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Setup Web Speech API
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = language;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [language]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onAnalyze(input, settings);
    }
  };

  const suggestions = [
    { label: "Smart IoT Greenhouse", complexity: "Pro" },
    { label: "Obstacle Avoiding Robot", complexity: "Medium" },
    { label: "Clap Switch Lamp", complexity: "Easy" },
    { label: "Weather Station", complexity: "Medium" }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto mt-20 px-6 animate-fade-in-up flex flex-col min-h-[70vh]">
      <ProSettingsPanel 
        isOpen={showProSettings} 
        onClose={() => setShowProSettings(false)} 
        settings={settings}
        setSettings={setSettings}
      />

      <div className="flex-grow">
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full glass border-electro-neon/30 text-[10px] font-black tracking-widest text-electro-neon uppercase">
            AI-Powered Component Price Finder
          </div>
          <h1 className="text-5xl sm:text-7xl font-display font-black text-white mb-6 leading-tight">
            FIND YOUR <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-electro-neon via-white to-electro-pink">
              COMPONENTS
            </span>
          </h1>
          <p className="text-gray-400 text-lg font-light max-w-2xl mx-auto">
            Simply describe your project or <button onClick={toggleListening} className="text-electro-neon hover:underline">use your voice</button> to get a complete shopping list.
          </p>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-electro-neon to-electro-purple rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
          
          <div className="relative glass rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            {/* Pro Badge & Button */}
            <div className="absolute top-4 right-4 z-10">
              <button 
                onClick={() => setShowProSettings(true)}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-electro-dark border border-electro-neon/30 hover:border-electro-neon transition-all"
              >
                <div className="w-2 h-2 rounded-full bg-electro-neon animate-pulse"></div>
                <span className="text-[10px] font-black text-electro-neon tracking-widest uppercase">Pro Mode</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-electro-neon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {isLoading && (
                 <div className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-electro-neon shadow-[0_0_15px_#00f2ff] animate-scan"></div>
                    <div className="w-16 h-16 border-4 border-electro-neon border-t-transparent rounded-full animate-spin mb-6"></div>
                    <div className="text-electro-neon font-display font-black text-xs tracking-[0.2em] uppercase animate-pulse text-center px-4">
                      {loadingMessages[loadingStep]}
                    </div>
                 </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch">
                <div className="flex-grow relative">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe your vision... (e.g., 'An automated plant watering system using Arduino')"
                    className="w-full bg-transparent text-white p-8 pt-12 outline-none text-xl font-light placeholder:text-white/20 resize-none min-h-[160px]"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`absolute bottom-6 right-6 p-4 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white/5 text-gray-400 hover:text-electro-neon'}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </button>
                </div>
                <div className="p-6 sm:p-8 flex items-center justify-center bg-white/5 border-t sm:border-t-0 sm:border-l border-white/10">
                  <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className={`w-full sm:w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                      isLoading || !input.trim()
                        ? 'bg-gray-800 text-gray-600 opacity-50 cursor-not-allowed'
                        : 'bg-white text-black hover:bg-electro-neon shadow-[0_0_30px_rgba(255,255,255,0.2)]'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => setInput(suggestion.label)}
              className="group flex items-center px-5 py-2.5 glass border-white/5 hover:border-electro-neon/40 rounded-xl transition-all"
            >
              <span className="text-xs font-semibold text-gray-300">{suggestion.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-20 pb-8 text-center opacity-40 hover:opacity-100 transition-opacity duration-500">
        <p className="font-mono text-[10px] tracking-[0.4em] text-white uppercase">
          made by <span className="text-electro-neon font-bold">Pruthvi B</span>
        </p>
      </div>
    </div>
  );
};

export default ProjectInput;
