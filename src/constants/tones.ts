export interface Tone {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export const TONES: Tone[] = [
  {
    id: 'formal',
    name: 'Formal',
    emoji: '💼',
    description: 'Structured, professional, no contractions',
  },
  {
    id: 'friendly',
    name: 'Friendly',
    emoji: '😊',
    description: 'Warm, approachable, conversational',
  },
  {
    id: 'polite',
    name: 'Polite',
    emoji: '🙏',
    description: 'Respectful, softened, considerate',
  },
  {
    id: 'brief',
    name: 'Brief',
    emoji: '⚡',
    description: 'Direct, clear, minimal filler words',
  },
  {
    id: 'assertive',
    name: 'Assertive',
    emoji: '🎯',
    description: 'Confident, firm, direct but respectful',
  },
];

export const DEFAULT_TONE = 'formal';
