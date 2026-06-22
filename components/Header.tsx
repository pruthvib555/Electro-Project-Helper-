
import React, { useState } from 'react';
import { AppMode, SupportedLanguage, UserProfile } from '../types';

interface HeaderProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  user: UserProfile;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentMode, setMode, language, setLanguage, user, onLogout }) => {
  const [showLangs, setShowLangs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const langLabels: Record<SupportedLanguage, string> = {
    [SupportedLanguage.ENGLISH]: 'English',
    [SupportedLanguage.HINDI]: 'हिन्दी',
    [SupportedLanguage.SPANISH]: 'Español',
    [SupportedLanguage.FRENCH]: 'Français',
    [SupportedLanguage.GERMAN]: 'Deutsch',
    [SupportedLanguage.CHINESE]: '中文',
    [SupportedLanguage.JAPANESE]: '日本語',
    [SupportedLanguage.KOREAN]: '한국어',
    [SupportedLanguage.ARABIC]: 'العربية',
    [SupportedLanguage.PORTUGUESE]: 'Português',
    [SupportedLanguage.RUSSIAN]: 'Русский',
    [SupportedLanguage.ITALIAN]: 'Italiano',
    [SupportedLanguage.BENGALI]: 'বাংলা',
    [SupportedLanguage.MARATHI]: 'मराठी',
    [SupportedLanguage.TELUGU]: 'తెలుగు',
    [SupportedLanguage.TAMIL]: 'தமிழ்',
    [SupportedLanguage.GUJARATI]: 'ગુજરાતી',
    [SupportedLanguage.URDU]: 'اردو',
    [SupportedLanguage.KANNADA]: 'ಕನ್ನಡ',
    [SupportedLanguage.MALAYALAM]: 'മലയാളം',
    [SupportedLanguage.PUNJABI]: 'ਪੰਜਾਬੀ',
    [SupportedLanguage.VIETNAMESE]: 'Tiếng Việt',
    [SupportedLanguage.TURKISH]: 'Türkçe',
    [SupportedLanguage.THAI]: 'ไทย',
    [SupportedLanguage.MALAY]: 'Bahasa Melayu',
    [SupportedLanguage.INDONESIAN]: 'Bahasa Indonesia',
    [SupportedLanguage.PERSIAN]: 'فارسی',
    [SupportedLanguage.POLISH]: 'Polski',
    [SupportedLanguage.DUTCH]: 'Nederlands',
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/5 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer group shrink-0" 
            onClick={() => setMode(AppMode.HOME)}
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-electro-neon to-electro-pink flex items-center justify-center mr-3 shadow-[0_0_20px_rgba(0,242,255,0.4)] group-hover:scale-110 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="absolute -top-1 -right-0 px-1.5 py-0.5 bg-electro-purple text-[8px] font-black rounded text-white tracking-tighter">AI</div>
            </div>
            <div className="hidden md:block">
              <span className="font-display font-black text-xl tracking-[0.2em] text-white">
                ELECTRO <span className="text-electro-neon">HELPER</span>
              </span>
              <p className="text-[10px] text-gray-500 font-mono tracking-widest leading-none mt-1 uppercase">Intelligent Parts Expert</p>
            </div>
          </div>

          {/* User Profile */}
          <div className="relative mx-4 flex items-center space-x-4">
            {/* Language Selector */}
            <div className="relative">
              <button 
                onClick={() => setShowLangs(!showLangs)}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-[10px] font-bold text-gray-300 min-w-[100px] justify-between"
              >
                <div className="flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-electro-neon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  <span className="truncate">{langLabels[language]}</span>
                </div>
              </button>
              
              {showLangs && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowLangs(false)} />
                  <div className="absolute top-full mt-2 left-0 w-48 glass rounded-xl border border-white/10 overflow-hidden shadow-2xl z-50 py-1 max-h-64 overflow-y-auto scrollbar-thin">
                    {(Object.entries(SupportedLanguage) as [string, SupportedLanguage][]).map(([key, value]) => (
                      <button
                        key={key}
                        onClick={() => {
                          setLanguage(value);
                          setShowLangs(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-[10px] font-bold hover:bg-electro-neon/10 transition-colors ${language === value ? 'text-electro-neon bg-electro-neon/5' : 'text-gray-400'}`}
                      >
                        {langLabels[value]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* User Avatar */}
            <div className="relative">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-10 h-10 rounded-full border border-electro-neon/30 overflow-hidden hover:border-electro-neon transition-all"
              >
                <img src={user.picture} alt={user.name} className="w-full h-full object-cover" />
              </button>
              
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute top-full mt-2 right-0 w-48 glass rounded-xl border border-white/10 overflow-hidden shadow-2xl z-50 py-3">
                    <div className="px-4 pb-3 mb-3 border-b border-white/5">
                      <p className="text-[10px] text-gray-400 font-mono uppercase mb-1">Signed in as</p>
                      <p className="text-xs font-bold text-white truncate">{user.name}</p>
                    </div>
                    <button
                      onClick={onLogout}
                      className="w-full text-left px-4 py-2 text-xs font-bold text-red-400 hover:bg-red-500/10 transition-colors flex items-center space-x-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex space-x-1 sm:space-x-3 bg-black/40 p-1.5 rounded-xl border border-white/5 overflow-x-auto max-w-[40%] sm:max-w-none no-scrollbar">
            <button
              onClick={() => setMode(AppMode.HOME)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-[10px] sm:text-xs font-display font-bold whitespace-nowrap transition-all duration-300 ${
                currentMode === AppMode.HOME || currentMode === AppMode.RESULTS
                  ? 'bg-gradient-to-r from-electro-neon/20 to-electro-purple/20 text-electro-neon border border-electro-neon/30'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              PROJECT ADVISOR
            </button>
            <button
              onClick={() => setMode(AppMode.VISION)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-[10px] sm:text-xs font-display font-bold whitespace-nowrap transition-all duration-300 ${
                currentMode === AppMode.VISION
                  ? 'bg-gradient-to-r from-electro-neon/20 to-electro-purple/20 text-electro-neon border border-electro-neon/30'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              SCANNER
            </button>
            <button
              onClick={() => setMode(AppMode.SANDBOX)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-[10px] sm:text-xs font-display font-bold whitespace-nowrap transition-all duration-300 ${
                currentMode === AppMode.SANDBOX
                  ? 'bg-gradient-to-r from-electro-neon/20 to-electro-purple/20 text-electro-neon border border-electro-neon/30'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              SANDBOX
            </button>
            <button
              onClick={() => setMode(AppMode.STORES)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-[10px] sm:text-xs font-display font-bold whitespace-nowrap transition-all duration-300 ${
                currentMode === AppMode.STORES
                  ? 'bg-gradient-to-r from-electro-neon/20 to-electro-purple/20 text-electro-neon border border-electro-neon/30'
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              STORES
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
