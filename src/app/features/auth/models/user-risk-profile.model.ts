import { User } from './user.model';

export interface UserRiskProfile {
  id: number;
  risk_per_trade_percent: string;
  max_daily_drawdown_percent: string | null;
  max_open_trades: number;
  use_risk_suggestions: boolean;
  user: User;
  created_at: string;
  updated_at: string;
}
