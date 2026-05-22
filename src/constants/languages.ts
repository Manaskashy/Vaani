export interface Language {
  code: string; // Google Speech-to-Text language code
  name: string;
  nativeName: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    flag: '🇮🇳',
  },
  {
    code: 'mr-IN',
    name: 'Marathi',
    nativeName: 'मराठी',
    flag: '🇮🇳',
  },
  {
    code: 'pa-IN',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    flag: '🇮🇳',
  },
  {
    code: 'auto',
    name: 'Auto Detect',
    nativeName: 'Auto Detect',
    flag: '✨',
  },
];

export const DEFAULT_LANGUAGE = 'hi-IN';
