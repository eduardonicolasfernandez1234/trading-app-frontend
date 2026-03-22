import { User } from './user.model';

export interface UserTradingPreferences {
  id: number;
  preferred_assets: string[];
  preferred_sessions: string[];
  allow_crypto: boolean;
  allow_forex: boolean;
  auto_close_enabled: boolean;
  user: User;
  created_at: string;
  updated_at: string;
}
