
import React, { useState } from 'react';

interface OnboardingTutorProps {
  onComplete: () => void;
}

const steps = [
  {
    title: "Welcome to ELECTRO HELPER!",
    description: "I'm your AI assistant. I'll help you find electronic components, check prices, and simulate circuits safely.",
    icon: "👋",
    highlight: "Welcome"
  },
  {
    title: "Project Advisor",
    description: "Simply describe your idea—like a 'Remote Controlled Car'—and I'll give you a full shopping list with real-time Indian market prices.",
    icon: "📋",
    highlight: "Advisor"
  },
  {
    title: "Visual Scanner",
    description: "Have a part you don't recognize? Use the Scanner to identify components instantly using your camera.",
    icon: "📷",
    highlight: "Scanner"
  },
  {
    title: "Circuit Sandbox",
    description: "Test your connections here before buying parts. I'll tell you if your circuit is safe or if it might let the 'blue smoke' out!",
    icon: "⚡",
    highlight: "Sandbox"
  },
  {
    title: "Local Store Finder",
    description: "Need parts today? I'll find the nearest physical electronics shops based on your GPS location.",
    icon: "📍",
    highlight: "Stores"
  }
];

const OnboardingTutor: React.FC<OnboardingTutorProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const skip = () => onComplete();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-electro-dark/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md">
        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-electro-neon via-electro-purple to-electro-pink rounded-[32px] blur-xl opacity-50 animate-pulse-slow"></div>
        
        <div className="relative glass rounded-[32px] border border-white/20 p-8 shadow-2xl overflow-hidden">
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-white/5">
            <div 
              className="h-full bg-electro-neon transition-all duration-500 ease-out"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            ></div>
          </div>

          <div className="mt-4 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-electro-neon/20 to-electro-purple/20 border border-electro-neon/30 flex items-center justify-center text-4xl mb-6 animate-bounce">
              {steps[currentStep].icon}
            </div>
            
            <h2 className="text-2xl font-display font-black text-white mb-4 tracking-tight">
              {steps[currentStep].title}
            </h2>
            
            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              {steps[currentStep].description}
            </p>

            <div className="w-full space-y-3">
              <button
                onClick={nextStep}
                className="w-full py-4 rounded-xl bg-electro-neon text-black font-black text-xs tracking-[0.2em] uppercase hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,242,255,0.4)]"
              >
                {currentStep === steps.length - 1 ? "LET'S START!" : "NEXT"}
              </button>
              
              <button
                onClick={skip}
                className="w-full py-2 text-[10px] font-mono text-gray-500 hover:text-white transition-colors uppercase tracking-widest"
              >
                Skip Tutorial
              </button>
            </div>

            {/* Pagination Dots */}
            <div className="mt-8 flex space-x-2">
              {steps.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === currentStep ? 'w-6 bg-electro-neon' : 'w-2 bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTutor;
