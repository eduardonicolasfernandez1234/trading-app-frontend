export interface TradingSignalPayload {
  direction: string;
  entry_price: string;
  stop_loss: string;
  execution_type: string;

  confidence_level?: string;
  session?: string;
  timeframe?: string;

  signal_time: string;
  raw_message?: string;

  asset_id: number;
  signal_source_id: number;
  signal_provider_id?: number | null;
}
