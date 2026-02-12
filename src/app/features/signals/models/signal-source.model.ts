export interface SignalSource {
  id: number;
  name: string;
  platform: string;
  platform_display: string;

  description?: string;
  is_private: boolean;

  timezone: string;
  language: string;

  signal_style?: string;
  signal_style_display?: string;

  risk_profile?: string;
  risk_profile_display?: string;

  created_at: string;
  updated_at: string;
}
