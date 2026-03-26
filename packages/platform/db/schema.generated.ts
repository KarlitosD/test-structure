import type { Generated } from 'kysely';

export interface Users {
  id: Generated<string>;
  email: string;
  name: string;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface AuthSessions {
  id: Generated<string>;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  created_at: Generated<Date>;
}

export interface Invoices {
  id: Generated<string>;
  user_id: string;
  amount: number;
  currency: string;
  status: Generated<string>;
  created_at: Generated<Date>;
  paid_at: Date | null;
}

export interface DB {
  users: Users;
  auth_sessions: AuthSessions;
  invoices: Invoices;
}
