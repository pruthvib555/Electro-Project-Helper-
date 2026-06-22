
import React, { useState, useMemo, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AnalysisResult, GroundingChunk, ChatMessage, SupportedLanguage } from '../types';
import { sendFollowUpMessage, generateSpeech } from '../services/geminiService';

// Helper function to decode base64 string manually as per guidelines
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper function to decode raw PCM audio bytes into an AudioBuffer as per guidelines
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface ResultDisplayProps {
  initialResult: AnalysisResult | null;
  onBack: () => void;
  language: SupportedLanguage;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ initialResult, onBack, language }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialResult) {
      setMessages([{ role: 'model', text: initialResult.text, groundingMetadata: initialResult.groundingMetadata }]);
    }
  }, [initialResult]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const { prices } = useMemo(() => {
    const firstMsg = messages.find(m => m.role === 'model' && m.text.includes('DATA_PRICES'));
    if (!firstMsg) return { prices: [] };
    const priceRegex = /DATA_PRICES:\s*(.*)/;
    const match = firstMsg.text.match(priceRegex);
    if (match && match[1]) {
      return {
        prices: match[1].split(';').map(part => {
          const [label, value] = part.split('|');
          return { label, value };
        }).filter(p => p.label && p.value)
      };
    }
    return { prices: [] };
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isSending) return;

    const userMsg = inputValue;
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsSending(true);

    try {
      const result = await sendFollowUpMessage(userMsg, language);
      setMessages(prev => [...prev, { role: 'model', text: result.text, groundingMetadata: result.groundingMetadata }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  const speak = async (text: string) => {
    // If already playing, stop current playback
    if (isPlaying) {
      currentSourceRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    try {
      setIsPlaying(true);
      
      // Initialize AudioContext on first user interaction to comply with browser policies
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      
      // Clean up text before TTS
      const cleanText = text.replace(/DATA_PRICES:.*$/m, '').replace(/[#*`]/g, '');
      const base64 = await generateSpeech(cleanText, language);
      
      // Decode raw PCM data as per guidelines
      const audioBuffer = await decodeAudioData(decodeBase64(base64), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.onended = () => {
        setIsPlaying(false);
        currentSourceRef.current = null;
      };
      
      currentSourceRef.current = source;
      source.start();
    } catch (error) {
      console.error("Audio playback error:", error);
      setIsPlaying(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 pb-32 animate-fade-in-up h-[calc(100vh-140px)] flex flex-col">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <button onClick={onBack} className="flex items-center text-gray-500 hover:text-white transition-all font-display font-bold text-xs tracking-widest group">
          <div className="w-8 h-8 rounded-lg glass flex items-center justify-center mr-3 group-hover:border-electro-neon/50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </div>
          NEW PROJECT
        </button>

        {prices.length > 0 && (
          <div className="glass rounded-xl px-4 py-2 border-white/10 flex items-center">
            <span className="text-[10px] font-display font-black text-electro-neon mr-3">TOTAL:</span>
            <span className="text-white font-mono text-sm">{prices[0].value}</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2 scroll-smooth glass rounded-3xl p-6 border-white/10 mb-6 bg-black/20">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] group relative ${msg.role === 'user' ? 'bg-electro-purple/20 border border-electro-purple/30 rounded-2xl rounded-tr-none p-4' : 'glass rounded-3xl rounded-tl-none p-6 sm:p-8 border-white/10 shadow-xl'}`}>
              
              {msg.role === 'model' && (
                <button 
                  onClick={() => speak(msg.text)}
                  className="absolute -right-4 -top-4 w-10 h-10 rounded-full bg-electro-neon text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:scale-110 active:scale-95 z-20"
                  aria-label={isPlaying ? "Stop speaking" : "Speak text"}
                >
                  {isPlaying ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              )}

              <div className="prose prose-invert max-w-none markdown-content font-sans text-sm sm:text-base">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {msg.text.replace(/DATA_PRICES:.*$/m, '').trim()}
                </ReactMarkdown>
              </div>

              {msg.groundingMetadata && msg.groundingMetadata.groundingChunks?.length > 0 && (
                <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {msg.groundingMetadata.groundingChunks.map((chunk: GroundingChunk, cIdx: number) => {
                    const link = chunk.web?.uri || chunk.maps?.uri;
                    if (!link) return null;
                    return (
                      <a key={cIdx} href={link} target="_blank" rel="noopener noreferrer" className="text-[10px] font-mono text-electro-neon hover:underline truncate bg-electro-neon/5 px-2 py-1 rounded">
                        🔗 {chunk.web?.title || "Verification Link"}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
        {isSending && (
          <div className="flex justify-start">
            <div className="glass rounded-3xl rounded-tl-none p-6 border-white/10 animate-pulse flex items-center space-x-2">
              <div className="w-2 h-2 bg-electro-neon rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-electro-neon rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-electro-neon rounded-full animate-bounce delay-150"></div>
              <span className="text-xs font-mono text-gray-500 ml-2 uppercase">Helper is Researching...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="fixed bottom-8 left-0 right-0 px-6 max-w-5xl mx-auto z-40">
        <form onSubmit={handleSendMessage} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-electro-neon to-electro-purple rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500"></div>
          <div className="relative glass rounded-xl border border-white/10 flex items-center p-2 shadow-2xl backdrop-blur-xl bg-black/40">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask a follow-up..."
              className="flex-grow bg-transparent text-white px-4 py-3 outline-none text-sm placeholder:text-white/20"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isSending}
              className={`p-3 rounded-lg transition-all ${!inputValue.trim() || isSending ? 'text-gray-600' : 'text-electro-neon hover:bg-electro-neon/10'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResultDisplay;
