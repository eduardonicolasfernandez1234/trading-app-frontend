export interface SignalSourcePayload {
  name: string;
  platform: string;

  description?: string;
  is_private?: boolean;

  timezone?: string;
  language?: string;

  signal_style?: string | null;
  risk_profile?: string | null;
}
