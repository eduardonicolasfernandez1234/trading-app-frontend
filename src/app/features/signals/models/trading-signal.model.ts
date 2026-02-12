import { SignalSource } from './signal-source.model';
import { SignalProvider } from './signal-provider.model';
import { SignalTakeProfit } from './signal-take-profit.model';
import { SignalContext } from './signal-context.model';

export interface TradingSignal {
  id: number;

  // --- CORE ---
  direction: string;
  direction_display: string;

  entry_price: string;
  stop_loss: string;

  execution_type: string;
  execution_type_display: string;

  confidence_level?: string;
  confidence_level_display?: string;

  session?: string;
  session_display?: string;

  timeframe?: string;
  signal_time: string;

  status: string;
  status_display: string;

  raw_message?: string;

  // --- RELATIONS (READ) ---
  asset: string;
  signal_source: SignalSource;
  signal_provider?: SignalProvider | null;

  take_profits: SignalTakeProfit[];
  context?: SignalContext | null;

  // --- META ---
  created_at: string;
  updated_at: string;
}
