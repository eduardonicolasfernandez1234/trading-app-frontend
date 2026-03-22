export interface TelegramAccount {
  id: number;
  name: string;
  api_id: number;
  api_hash: string;
  phone_number: string;
  session_name: string;
  pid: number | null;
  phone_code_hash: string | null;
  awaiting_2fa: boolean;
  is_authenticated: boolean;
  is_running: boolean;
  created_at: string;
  updated_at: string;
}
