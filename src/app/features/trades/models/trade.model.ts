import { Asset } from '@/app/features/assets/models/asset.model';
import { TradingSignal } from '@/app/features/signals/models/trading-signal.model';
import { TradeAccount } from './trade-account.model';
import { TradeEntry } from './trade-entry.model';
import { TradeClose } from './trade-close.model';
import { TradeCost } from './trade-cost.model';

export interface Trade {
  id: number;
  status: string;
  status_display: string;
  direction: string | null;
  direction_display: string | null;
  opened_at: string;
  closed_at: string | null;
  notes: string | null;
  trade_account: TradeAccount;
  asset: Asset;
  trading_signal: TradingSignal | null;
  entries: TradeEntry[];
  closes: TradeClose[];
  costs: TradeCost[];
  created_at: string;
  updated_at: string;
}
