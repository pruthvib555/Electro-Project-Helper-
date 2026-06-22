
export interface UserProfile {
  name: string;
  email: string;
  picture: string;
  id: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        content: string;
      }[];
    }[];
  };
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
  groundingSupports?: any[];
  searchEntryPoint?: any;
  webSearchQueries?: string[];
}

export interface AnalysisResult {
  text: string;
  groundingMetadata?: GroundingMetadata;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  groundingMetadata?: GroundingMetadata;
}

export enum AppMode {
  HOME = 'HOME',
  RESULTS = 'RESULTS',
  STORES = 'STORES',
  VISION = 'VISION',
  SANDBOX = 'SANDBOX'
}

export enum SupportedLanguage {
  ENGLISH = 'en-US',
  HINDI = 'hi-IN',
  SPANISH = 'es-ES',
  FRENCH = 'fr-FR',
  GERMAN = 'de-DE',
  CHINESE = 'zh-CN',
  JAPANESE = 'ja-JP',
  KOREAN = 'ko-KR',
  ARABIC = 'ar-SA',
  PORTUGUESE = 'pt-BR',
  RUSSIAN = 'ru-RU',
  ITALIAN = 'it-IT',
  BENGALI = 'bn-IN',
  MARATHI = 'mr-IN',
  TELUGU = 'te-IN',
  TAMIL = 'ta-IN',
  GUJARATI = 'gu-IN',
  URDU = 'ur-PK',
  KANNADA = 'kn-IN',
  MALAYALAM = 'ml-IN',
  PUNJABI = 'pa-IN',
  VIETNAMESE = 'vi-VN',
  TURKISH = 'tr-TR',
  THAI = 'th-TH',
  MALAY = 'ms-MY',
  INDONESIAN = 'id-ID',
  PERSIAN = 'fa-IR',
  POLISH = 'pl-PL',
  DUTCH = 'nl-NL'
}

export type PartReliability = 'hobby' | 'industrial' | 'professional';
export type OptimizationGoal = 'cost' | 'performance' | 'power';
export type VendorType = 'local' | 'global' | 'any';

export interface ProjectSettings {
  budget?: number;
  reliability: PartReliability;
  optimization: OptimizationGoal;
  vendorPreference: VendorType;
  batchSize: number;
}

export interface IdentifiedComponent {
  name: string;
  value?: string;
  description: string;
}

export interface CircuitElement {
  id: string;
  type: 'led' | 'resistor' | 'battery' | 'microcontroller' | 'wire' | 'fuse' | 'thermistor';
  x: number;
  y: number;
  rotation?: number;
  color?: string;
  connectedTo?: string[]; // IDs of other elements
}

export interface SimulationResult {
  status: 'success' | 'fail';
  message: string;
  explanation: string;
}
