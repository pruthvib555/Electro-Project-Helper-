
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ProjectInput from './components/ProjectInput';
import ResultDisplay from './components/ResultDisplay';
import StoreFinder from './components/StoreFinder';
import VisionScanner from './components/VisionScanner';
import CircuitSandbox from './components/CircuitSandbox';
import OnboardingTutor from './components/OnboardingTutor';
import LoginScreen from './components/LoginScreen';
import { startProjectChat } from './services/geminiService';
import { AnalysisResult, AppMode, SupportedLanguage, ProjectSettings, UserProfile } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showTutor, setShowTutor] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('electro_helper_lang');
    return (saved as SupportedLanguage) || SupportedLanguage.ENGLISH;
  });

  useEffect(() => {
    localStorage.setItem('electro_helper_lang', language);
  }, [language]);

  useEffect(() => {
    const savedUser = localStorage.getItem('electro_helper_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    const tutorialCompleted = localStorage.getItem('electro_helper_tutorial_v1');
    if (!tutorialCompleted) {
      setShowTutor(true);
    }
  }, []);

  const handleLogin = (response: any) => {
    // Decoding JWT locally (in production, use a library or backend validation)
    try {
      const base64Url = response.credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));

      const payload = JSON.parse(jsonPayload);
      const userProfile: UserProfile = {
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
        id: payload.sub
      };
      
      setUser(userProfile);
      localStorage.setItem('electro_helper_user', JSON.stringify(userProfile));
    } catch (e) {
      console.error("Login failed", e);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('electro_helper_user');
    window.location.reload(); // Reset state
  };

  const handleTutorComplete = () => {
    localStorage.setItem('electro_helper_tutorial_v1', 'true');
    setShowTutor(false);
  };

  const handleAnalyze = async (description: string, settings?: ProjectSettings) => {
    setLoading(true);
    try {
      const result = await startProjectChat(description, language, settings);
      setAnalysisResult(result);
      setMode(AppMode.RESULTS);
    } catch (error) {
      console.error(error);
      alert("Something went wrong with the analysis. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToHome = () => {
    setMode(AppMode.HOME);
    setAnalysisResult(null);
  };

  // Mandatory Login Screen
  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (mode) {
      case AppMode.RESULTS:
        return (
          <ResultDisplay 
            initialResult={analysisResult} 
            onBack={handleBackToHome} 
            language={language}
          />
        );
      case AppMode.STORES:
        return <StoreFinder language={language} />;
      case AppMode.VISION:
        return <VisionScanner language={language} />;
      case AppMode.SANDBOX:
        return <CircuitSandbox language={language} />;
      case AppMode.HOME:
      default:
        return (
          <ProjectInput 
            onAnalyze={handleAnalyze} 
            isLoading={loading} 
            language={language}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-electro-dark font-sans selection:bg-electro-neon selection:text-black">
      {showTutor && <OnboardingTutor onComplete={handleTutorComplete} />}
      
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-electro-purple/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-[30%] -right-[10%] w-[40%] h-[40%] bg-electro-neon/10 rounded-full blur-[100px]"></div>
        <div className="absolute -bottom-[10%] left-[20%] w-[60%] h-[40%] bg-electro-pink/10 rounded-full blur-[120px]"></div>
      </div>

      <Header 
        currentMode={mode} 
        setMode={setMode} 
        language={language} 
        setLanguage={setLanguage} 
        user={user}
        onLogout={handleLogout}
      />
      
      <main className="relative z-10 pt-4 pb-12">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
