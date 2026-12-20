// The __Host- prefix needs Secure, which plain-http development cannot set: there the cookie keeps the bare name.
export const SESSION_COOKIE_SECURE = process.env.NODE_ENV === 'production';
export const SESSION_COOKIE_NAME = SESSION_COOKIE_SECURE ? '__Host-ecampus-session' : 'ecampus-session';

export const SESSION_IDLE_SECONDS = 60 * 60;
export const SESSION_ABSOLUTE_SECONDS = 24 * 60 * 60;
// last_seen_at is written at most this often, so an active user costs one write per interval, not per request.
export const SESSION_TOUCH_INTERVAL_SECONDS = 5 * 60;
// How long a process trusts a session it has read; a revocation made by another instance waits this long at most.
export const SESSION_CACHE_MILLISECONDS = 30 * 1000;

export const BFF_ISSUER = 'ecampus';
export const CORE_API_AUDIENCE = 'core-api';
export const MOBILE_API_ISSUER = 'mobile-api';
export const BFF_TOKEN_LIFETIME_SECONDS = 300;
// A token is reused until this long before it expires, so core-api never receives one about to lapse.
export const BFF_TOKEN_REUSE_MARGIN_SECONDS = 30;

export const ACCOUNT_DISABLED_CODE = 'account_disabled';
