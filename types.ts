
export type SoundType = 'click' | 'whistle' | 'double-click';
export type Language = 'en' | 'zh-CN' | 'zh-TW' | 'fr' | 'ja' | 'ko';
export type Theme = 'light' | 'dark' | 'system';

export interface HistoryItem {
  id: string;
  time: string;
  sound: SoundType;
}

export interface TrainingSession {
  id: string;
  timestamp: number;
  count: number;
  label?: string;
}

export interface AppState {
  count: number;
  currentSound: SoundType;
  language: Language;
  theme: Theme;
}
