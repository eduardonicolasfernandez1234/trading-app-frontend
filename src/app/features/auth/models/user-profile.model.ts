import { User } from './user.model';

export interface UserProfile {
  id: number;
  display_name: string | null;
  country: string | null;
  timezone: string;
  experience_years: number;
  notes: string | null;
  user: User;
  created_at: string;
  updated_at: string;
}
