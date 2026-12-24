export const SESSION_IDLE_SECONDS = 60 * 60;
export const SESSION_ABSOLUTE_SECONDS = 24 * 60 * 60;
// The session cookie is written again at most this often, so an active user does not get a new cookie per request.
export const SESSION_TOUCH_INTERVAL_SECONDS = 5 * 60;

export const BFF_ISSUER = 'ecampus';
export const CORE_API_AUDIENCE = 'core-api';
export const BFF_TOKEN_LIFETIME_SECONDS = 300;
// A token is reused until this long before it expires, so core-api never receives one about to lapse.
export const BFF_TOKEN_REUSE_MARGIN_SECONDS = 30;

// Error codes of the Campus API.
export const ACCOUNT_DISABLED_CODE = 'account_disabled';
export const INVALID_CREDENTIALS_CODE = 'invalid_credentials';
export const INVALID_REQUEST_CODE = 'invalid_request';
export const LOCKED_OUT_CODE = 'locked_out';
