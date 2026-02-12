export interface SignalTakeProfitPayload {
  trading_signal_id: number;

  price: string;
  level: number;
  percentage_close?: string | null;
}
