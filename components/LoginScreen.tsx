
import React, { useEffect } from 'react';

interface LoginScreenProps {
  onLogin: (response: any) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  useEffect(() => {
    // Initialize Google Identity Services
    // Use type casting to window as any to access the google property added by the script
    const google = (window as any).google;
    if (google) {
      google.accounts.id.initialize({
        client_id: "898517228227-8u1v1c8b7h1f8b7h1f8b7h1f8b7h1f8b.apps.googleusercontent.com", // Placeholder: In a real app, this would be a real Client ID
        callback: onLogin,
        auto_select: false,
      });

      google.accounts.id.renderButton(
        document.getElementById("google-signin-btn"),
        { theme: "filled_blue", size: "large", width: 280, shape: "pill" }
      );
    }
  }, [onLogin]);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-electro-dark overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-electro-neon/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-electro-purple/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-md px-6 animate-fade-in-up">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-tr from-electro-neon to-electro-pink p-0.5 shadow-[0_0_50px_rgba(0,242,255,0.3)] mb-8 animate-pulse-slow">
            <div className="w-full h-full bg-electro-dark rounded-[22px] flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-electro-neon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          
          <h1 className="text-4xl font-display font-black text-white mb-4 tracking-tight">
            ELECTRO <span className="text-electro-neon">HELPER</span>
          </h1>
          <p className="text-gray-400 text-sm font-light max-w-xs mx-auto leading-relaxed">
            Please sign in with your Google Account to access the Master Component Expert and Project Advisor.
          </p>
        </div>

        <div className="glass rounded-[32px] border border-white/10 p-10 flex flex-col items-center shadow-2xl">
          <div className="mb-8 p-4 bg-electro-neon/5 rounded-2xl border border-electro-neon/20 flex items-center space-x-3 w-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-electro-neon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span className="text-[10px] font-mono font-black text-electro-neon uppercase tracking-widest">Mandatory Secure Access</span>
          </div>

          <div id="google-signin-btn" className="hover:scale-105 transition-transform duration-300"></div>
          
          <div className="mt-8 pt-8 border-t border-white/5 w-full text-center">
            <p className="text-[10px] text-gray-500 font-mono tracking-tighter uppercase">
              By signing in, you agree to our <br/>
              <span className="text-gray-400">Engineering Terms of Service</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
