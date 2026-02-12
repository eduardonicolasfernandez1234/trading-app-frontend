export const RISK_PROFILE_OPTIONS = [
  {value: 'conservative', label: 'Conservative'},
  {value: 'moderate', label: 'Moderate'},
  {value: 'aggressive', label: 'Aggressive'},
] as const;

export type RiskProfileType = typeof RISK_PROFILE_OPTIONS[number]['value'];
