export interface SignalPerformance {
  id: number;
  total_signals: number;
  executed_signals: number;
  winning_signals: number;
  losing_signals: number;
  win_rate: string;
  avg_pips: string;
  avg_profit_loss: string;
  signal_source: { id: number; name: string } | null;
  signal_provider: { id: number; name: string } | null;
  period_start: string;
  period_end: string;
  created_at: string;
  updated_at: string;
}
