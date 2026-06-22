import { GoogleGenAI, Type, Modality, Chat } from "@google/genai";
import { AnalysisResult, IdentifiedComponent, SimulationResult, SupportedLanguage, ProjectSettings, GroundingMetadata } from "../types";

// The API key is obtained exclusively from process.env.API_KEY
const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing from the environment.");
  }
  return new GoogleGenAI({ apiKey });
};

let activeChat: Chat | null = null;

const getLanguageName = (lang: SupportedLanguage): string => {
  const mapping: Record<SupportedLanguage, string> = {
    [SupportedLanguage.ENGLISH]: "English",
    [SupportedLanguage.HINDI]: "Hindi",
    [SupportedLanguage.SPANISH]: "Spanish",
    [SupportedLanguage.FRENCH]: "French",
    [SupportedLanguage.GERMAN]: "German",
    [SupportedLanguage.CHINESE]: "Chinese",
    [SupportedLanguage.JAPANESE]: "Japanese",
    [SupportedLanguage.KOREAN]: "Korean",
    [SupportedLanguage.ARABIC]: "Arabic",
    [SupportedLanguage.PORTUGUESE]: "Portuguese",
    [SupportedLanguage.RUSSIAN]: "Russian",
    [SupportedLanguage.ITALIAN]: "Italian",
    [SupportedLanguage.BENGALI]: "Bengali",
    [SupportedLanguage.MARATHI]: "Marathi",
    [SupportedLanguage.TELUGU]: "Telugu",
    [SupportedLanguage.TAMIL]: "Tamil",
    [SupportedLanguage.GUJARATI]: "Gujarati",
    [SupportedLanguage.URDU]: "Urdu",
    [SupportedLanguage.KANNADA]: "Kannada",
    [SupportedLanguage.MALAYALAM]: "Malayalam",
    [SupportedLanguage.PUNJABI]: "Punjabi",
    [SupportedLanguage.VIETNAMESE]: "Vietnamese",
    [SupportedLanguage.TURKISH]: "Turkish",
    [SupportedLanguage.THAI]: "Thai",
    [SupportedLanguage.MALAY]: "Malay",
    [SupportedLanguage.INDONESIAN]: "Indonesian",
    [SupportedLanguage.PERSIAN]: "Persian",
    [SupportedLanguage.POLISH]: "Polish",
    [SupportedLanguage.DUTCH]: "Dutch",
  };
  return mapping[lang] || "English";
};

export const startProjectChat = async (
  projectDescription: string, 
  language: SupportedLanguage = SupportedLanguage.ENGLISH,
  settings?: ProjectSettings
): Promise<AnalysisResult> => {
  const ai = getAIClient();
  const langName = getLanguageName(language);
  
  const settingsPrompt = settings ? `
    PROJECT CONSTRAINTS (PRO MODE):
    - Target Budget: ${settings.budget ? '₹' + settings.budget : 'No limit'}
    - Reliability Tier: ${settings.reliability.toUpperCase()} (Choose parts accordingly)
    - Optimization Goal: ${settings.optimization.toUpperCase()}
    - Vendor Preference: ${settings.vendorPreference === 'global' ? 'Global Distributors (DigiKey, Mouser)' : settings.vendorPreference === 'local' ? 'Local Indian Retailers (Robu.in, ElectronicsComp, Silverline)' : 'Any'}
    - Quantity Multiplier: ${settings.batchSize} unit(s)
  ` : '';

  activeChat = ai.chats.create({
    model: 'gemini-3-pro-preview', 
    config: {
      systemInstruction: `You are the "Master Component Expert" at ELECTRO HELPER. 
      Your mission is to identify components and find real-time market prices for hobbyist and professional projects.
      ALWAYS RESPOND IN: ${langName}.
      ${settingsPrompt}
      1. Use Google Search to find actual current prices from Indian retailers (in ₹).
      2. Provide a detailed bill of materials in a Markdown table.
      3. Include technical specifications and alternative parts if the primary is expensive.
      4. End your message with the total estimated project cost in this format:
      DATA_PRICES: INR|₹[Value];USD|$[Value]`,
      tools: [{ googleSearch: {} }]
    }
  });

  const response = await activeChat.sendMessage({ message: projectDescription });
  return {
    text: response.text || "No response",
    groundingMetadata: response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined
  };
};

export const sendFollowUpMessage = async (message: string, language: SupportedLanguage = SupportedLanguage.ENGLISH): Promise<AnalysisResult> => {
  if (!activeChat) throw new Error("No active session");
  const response = await activeChat.sendMessage({ message });
  return {
    text: response.text || "No response",
    groundingMetadata: response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined
  };
};

export const generateSpeech = async (text: string, language: SupportedLanguage = SupportedLanguage.ENGLISH): Promise<string> => {
  const ai = getAIClient();
  const langName = getLanguageName(language);
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Clearly and helpfully state in ${langName}: ${text.substring(0, 1000)}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Audio generation failed");
  return base64Audio;
};

export const findLocalStores = async (latitude: number, longitude: number, language: SupportedLanguage = SupportedLanguage.ENGLISH): Promise<AnalysisResult> => {
  const ai = getAIClient();
  const langName = getLanguageName(language);
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Locate active electronic component retail stores near my current coordinates. Respond in ${langName}.`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: { retrievalConfig: { latLng: { latitude, longitude } } }
    },
  });
  return { 
    text: response.text || "", 
    groundingMetadata: response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined 
  };
};

export const identifyComponentsFromImage = async (base64Data: string, language: SupportedLanguage = SupportedLanguage.ENGLISH): Promise<IdentifiedComponent[]> => {
  const ai = getAIClient();
  const langName = getLanguageName(language);
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: 'image/jpeg' } },
        { text: `Analyze this image and identify all electronic components (resistors, ICs, modules, sensors, etc.). Provide a brief description and estimated value for each in ${langName}. Return as JSON.` }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          components: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["name", "description"],
            },
          },
        },
        required: ["components"],
      }
    },
  });
  const parsed = JSON.parse(response.text || '{"components": []}');
  return parsed.components || [];
};

export const validateCircuit = async (circuitDescription: string, language: SupportedLanguage = SupportedLanguage.ENGLISH): Promise<SimulationResult> => {
  const ai = getAIClient();
  const langName = getLanguageName(language);
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Safety and logic analysis for this circuit: "${circuitDescription}". Explain risks or improvements in ${langName}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, enum: ['success', 'fail'] },
          message: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ['status', 'message', 'explanation']
      }
    }
  });
  return JSON.parse(response.text || '{}') as SimulationResult;
};