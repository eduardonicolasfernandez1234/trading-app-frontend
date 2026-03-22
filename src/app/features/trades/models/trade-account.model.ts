import { User } from '@/app/features/auth/models/user.model';

export interface TradeAccount {
  id: number;
  name: string;
  broker: string;
  initial_balance: string;
  currency: string;
  is_demo: boolean;
  user: User | null;
  created_at: string;
  updated_at: string;
}
