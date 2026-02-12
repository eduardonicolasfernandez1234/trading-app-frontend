export const PLATFORM_OPTIONS = [
  {value: 'telegram', label: 'Telegram'},
  {value: 'whatsapp', label: 'WhatsApp'},
  {value: 'discord', label: 'Discord'},
  {value: 'other', label: 'Other'},
] as const;

export type PlatformType = typeof PLATFORM_OPTIONS[number]['value'];
