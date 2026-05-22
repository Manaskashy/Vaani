export interface OutputMode {
  id: string;
  name: string;
  icon: string; // Icon identifier for @expo/vector-icons (Ionicons or MaterialCommunityIcons)
  description: string;
  type: 'email' | 'whatsapp' | 'slack' | 'sms' | 'linkedin' | 'complaint_letter';
}

export const MODES: OutputMode[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: 'logo-whatsapp',
    description: 'Casual, friendly chat message',
    type: 'whatsapp',
  },
  {
    id: 'email',
    name: 'Email',
    icon: 'mail-outline',
    description: 'Structured email with subject & body',
    type: 'email',
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: 'chatbubbles-outline',
    description: 'Workplace message with appropriate tags',
    type: 'slack',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: 'logo-linkedin',
    description: 'Professional networking post or message',
    type: 'linkedin',
  },
  {
    id: 'sms',
    name: 'SMS',
    icon: 'phone-portrait-outline',
    description: 'Direct message under 160 characters',
    type: 'sms',
  },
  {
    id: 'complaint_letter',
    name: 'Complaint',
    icon: 'document-text-outline',
    description: 'Formal and assertive dispute letter',
    type: 'complaint_letter',
  },
];

export const DEFAULT_MODE = 'whatsapp';
