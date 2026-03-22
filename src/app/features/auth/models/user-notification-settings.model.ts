import { User } from './user.model';

export interface UserNotificationSettings {
  id: number;
  notify_trade_open: boolean;
  notify_trade_close: boolean;
  notify_drawdown_alert: boolean;
  email_notifications: boolean;
  push_notifications: boolean;
  user: User;
  created_at: string;
  updated_at: string;
}
