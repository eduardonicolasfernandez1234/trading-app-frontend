export interface SignalTakeProfit {
  id: number;

  price: string;
  level: number;
  percentage_close?: string;

  created_at: string;
  updated_at: string;
}
