export const ROOT_PATH = '/';
export const NOT_FOUND_PATH = '/not-found';
export const LOGIN_PATH = '/login';
// Public because it sits under LOGIN_PATH.
export const KPIID_FAILED_PATH = '/login/kpi-id-failed';
// Starts a KPI ID sign-in: the KPI ID initiate login URI, registered next to the redirect URI
// `/api/auth/callback/kpi-id`, which Better Auth serves.
export const KPIID_LOGIN_PATH = '/api/kpi-id';
export const PUBLIC_PATHS = [
  '/login',
  '/password-reset',
  '/email-confirmation',
  '/curator-search',
  '/suggestions',
  '/support',
  '/faq',
];
export const MODULES_BASE_PATH = '/module';
export const CODE_OF_HONOR_PATH = '/accept-code-of-honor';
