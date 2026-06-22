
import React from 'react';
import { ProjectSettings, PartReliability, OptimizationGoal, VendorType } from '../types';

interface ProSettingsPanelProps {
  settings: ProjectSettings;
  setSettings: (settings: ProjectSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

const ProSettingsPanel: React.FC<ProSettingsPanelProps> = ({ settings, setSettings, isOpen, onClose }) => {
  if (!isOpen) return null;

  const updateSetting = <K extends keyof ProjectSettings>(key: K, value: ProjectSettings[K]) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl">
        <div className="absolute -inset-1 bg-gradient-to-r from-electro-neon via-electro-purple to-electro-pink rounded-[32px] blur-xl opacity-30"></div>
        
        <div className="relative glass rounded-[32px] border border-white/20 p-8 shadow-2xl overflow-hidden bg-electro-dark/95">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-electro-neon/10 border border-electro-neon/30 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-electro-neon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-display font-black text-white tracking-tight uppercase">Project Pro Settings</h2>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors p-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-6">
            {/* Budget & Batch */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Target Budget (₹)</label>
                <input 
                  type="number" 
                  value={settings.budget || ''}
                  onChange={(e) => updateSetting('budget', parseInt(e.target.value) || undefined)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-electro-neon/50 transition-colors font-mono"
                  placeholder="Unlimited"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Unit Batch Size</label>
                <input 
                  type="number" 
                  value={settings.batchSize}
                  onChange={(e) => updateSetting('batchSize', Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-electro-neon/50 transition-colors font-mono"
                />
              </div>
            </div>

            {/* Reliability Tier */}
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Reliability Tier</label>
              <div className="grid grid-cols-3 gap-2">
                {(['hobby', 'industrial', 'professional'] as PartReliability[]).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => updateSetting('reliability', tier)}
                    className={`px-3 py-2 rounded-lg text-[10px] font-bold border transition-all ${
                      settings.reliability === tier 
                      ? 'bg-electro-neon/20 border-electro-neon text-electro-neon shadow-[0_0_10px_rgba(0,242,255,0.2)]' 
                      : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    {tier.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Optimization */}
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Engineering Goal</label>
              <div className="grid grid-cols-3 gap-2">
                {(['cost', 'performance', 'power'] as OptimizationGoal[]).map((goal) => (
                  <button
                    key={goal}
                    onClick={() => updateSetting('optimization', goal)}
                    className={`px-3 py-2 rounded-lg text-[10px] font-bold border transition-all ${
                      settings.optimization === goal 
                      ? 'bg-electro-pink/20 border-electro-pink text-electro-pink shadow-[0_0_10px_rgba(255,0,217,0.2)]' 
                      : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    {goal.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Vendor Preference */}
            <div>
              <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Vendor Preference</label>
              <div className="grid grid-cols-3 gap-2">
                {(['local', 'global', 'any'] as VendorType[]).map((v) => (
                  <button
                    key={v}
                    onClick={() => updateSetting('vendorPreference', v)}
                    className={`px-3 py-2 rounded-lg text-[10px] font-bold border transition-all ${
                      settings.vendorPreference === v 
                      ? 'bg-electro-purple/20 border-electro-purple text-electro-purple shadow-[0_0_10px_rgba(112,0,255,0.2)]' 
                      : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    {v.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full mt-6 py-4 rounded-xl bg-white text-black font-black text-xs tracking-[0.2em] uppercase hover:bg-electro-neon transition-colors"
            >
              Apply Configurations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProSettingsPanel;
