export interface SignalProviderPayload {
  name: string;
  alias?: string;
  is_anonymous?: boolean;
  experience_level?: string;
  notes?: string;

  signal_source_id: number;
}
