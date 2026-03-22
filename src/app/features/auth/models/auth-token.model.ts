export interface AuthToken {
  access: string;
  refresh: string;
  // Token endpoint also returns these for convenience
  id?: number;
  email?: string;
  role?: string;
}
