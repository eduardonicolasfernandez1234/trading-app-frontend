export interface TradeCost {
  id: number;
  cost_type: string;
  cost_type_display: string;
  amount: string;
  incurred_at: string | null;
  trade_id: number | null;
  trade_close_id: number | null;
  created_at: string;
  updated_at: string;
}
