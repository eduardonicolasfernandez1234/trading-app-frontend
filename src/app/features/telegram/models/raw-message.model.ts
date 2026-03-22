export interface RawMessage {
  id: number;
  telegram_message_id: number;
  channel_id: number;
  channel_title: string;
  channel_username: string;
  sender_id: number | null;
  sender_name: string | null;
  raw_text: string;
  message_date: string;
  chat_type: string;
  telegram_account_id: number;
  created_at: string;
}
