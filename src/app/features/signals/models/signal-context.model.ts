export interface SignalContext {
  id: number;

  market_condition?: string;
  market_condition_display?: string;

  volatility_level?: string;
  volatility_level_display?: string;

  news_related: boolean;
  commentary?: string;

  created_at: string;
  updated_at: string;
}
