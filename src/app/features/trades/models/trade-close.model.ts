import { TradeCloseResult } from './trade-close-result.model';

export interface TradeClose {
  id: number;
  close_price: string;
  lot_size: string;
  closed_at: string;
  close_reason: string;
  close_reason_display: string;
  external_close_id: string | null;
  trade_id: number;
  result: TradeCloseResult | null;
  created_at: string;
  updated_at: string;
}
