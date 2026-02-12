import { SignalSource } from './signal-source.model';

export interface SignalProvider {
  id: number;
  name: string;
  alias?: string;
  is_anonymous: boolean;
  experience_level?: string;
  notes?: string;

  signal_source: SignalSource;

  created_at: string;
  updated_at: string;
}
