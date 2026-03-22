export interface AnalyticsSnapshot {
  id: number;
  period_start: string;
  period_end: string;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: string;
  total_pips: string;
  total_profit_loss: string;
  avg_profit_per_trade: string;
  avg_loss_per_trade: string;
  profit_factor: string | null;
  max_drawdown: string;
  trade_account: { id: number; name: string } | null;
  created_at: string;
  updated_at: string;
}
