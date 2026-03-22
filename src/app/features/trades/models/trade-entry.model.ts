export interface TradeEntry {
  id: number;
  entry_price: string;
  lot_size: string;
  opened_at: string;
  entry_source: string;
  entry_source_display: string;
  external_entry_id: string | null;
  trade_id: number;
  created_at: string;
  updated_at: string;
}
