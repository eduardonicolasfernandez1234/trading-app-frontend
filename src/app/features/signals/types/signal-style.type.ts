export const SIGNAL_STYLE_OPTIONS = [
  {value: 'scalping', label: 'Scalping'},
  {value: 'day', label: 'Day Trading'},
  {value: 'swing', label: 'Swing Trading'},
] as const;

export type SignalStyleType = typeof SIGNAL_STYLE_OPTIONS[number]['value'];
