export interface TelegramStatus {
  id: number;
  name: string;
  phone_number: string;
  is_authenticated: boolean;
  is_running: boolean;
  pid: number | null;
  pending_auth: 'code' | '2fa' | null;
}
