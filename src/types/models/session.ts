import { UserCategory } from '@/types/enums/user-category';

/**
 * A Campus account as the session keeps it: who the user acts as and what they may open.
 */
export interface SessionAccount {
  id: number;
  username: string;
  fullName: string;
  roles: UserCategory[];
  modules: string[];
}

/**
 * A Campus account as the internal auth endpoints of the Campus API return it.
 */
export interface CampusAccount extends SessionAccount {
  // The legacy Campus session id behind the old campus SID cookie.
  sessionId: string;
  active: boolean;
}

export type SessionMethod = 'kpi-id' | 'password' | 'behalf';

export type RevocationReason = 'user' | 'password' | 'support' | 'account';

export interface SessionClient {
  address?: string;
  userAgent?: string;
}

/**
 * A browser session. Times are epoch seconds; the cookie secret is never kept, only its SHA-256 (`hash`).
 */
export interface Session {
  hash: string;
  publicId: string;
  // The KPI ID subject; absent for password sign-ins.
  person?: string;
  accounts: SessionAccount[];
  activeAccountId: number;
  // The administrator who signed in on behalf of the account.
  actor?: SessionAccount;
  method: SessionMethod;
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  client: SessionClient;
}
