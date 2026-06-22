
import React, { useState } from 'react';
import { findLocalStores } from '../services/geminiService';
import { AnalysisResult, SupportedLanguage } from '../types';
import ResultDisplay from './ResultDisplay';

interface StoreFinderProps {
  language: SupportedLanguage;
}

const StoreFinder: React.FC<StoreFinderProps> = ({ language }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFindStores = () => {
    setLoading(true);
    setError(null);
    setResult(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const analysis = await findLocalStores(latitude, longitude, language);
          setResult(analysis);
        } catch (err) {
          setError("Failed to fetch store information. Please try again.");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("Unable to retrieve your location. Please allow location access.");
        setLoading(false);
      }
    );
  };

  if (result) {
    return (
      <ResultDisplay 
        initialResult={result} 
        onBack={() => setResult(null)} 
        language={language}
      />
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-16 px-4 text-center animate-fade-in-up">
       <div className="inline-block p-4 rounded-full bg-electro-purple/10 mb-6 border border-electro-purple/30 shadow-[0_0_30px_rgba(191,0,255,0.2)]">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-electro-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>

      <h1 className="text-3xl font-display font-bold text-white mb-4">
        Find Component Stores Near You
      </h1>
      <p className="text-gray-400 mb-8 max-w-md mx-auto">
        Locate the best places to buy resistors, sensors, and boards in your local area using real-time maps data.
      </p>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <button
        onClick={handleFindStores}
        disabled={loading}
        className={`px-8 py-4 rounded-xl font-bold text-lg flex items-center mx-auto transition-all duration-300 ${
          loading
            ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-electro-neon to-electro-purple text-black hover:scale-105 hover:shadow-[0_0_20px_rgba(0,255,255,0.4)]'
        }`}
      >
        {loading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Locating...
          </>
        ) : (
          "Use My Location"
        )}
      </button>
    </div>
  );
};

export default StoreFinder;
