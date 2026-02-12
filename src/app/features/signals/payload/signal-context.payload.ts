export interface SignalContextPayload {
  trading_signal_id: number;

  market_condition?: string | null;
  volatility_level?: string | null;

  news_related?: boolean;
  commentary?: string;
}
