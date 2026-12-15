import 'server-only';
import JWT, { JwtPayload } from 'jsonwebtoken';
import { cookies } from 'next/headers';

import { TOKEN_COOKIE_NAME } from '@/lib/constants/common';
import { CampusJwtPayload } from '@/types/campus-jwt-payload';

export const getJWTPayload = <T extends JwtPayload>(token: string) => {
  return JWT.decode(token, { json: true }) as T;
};

// Campus still issues the legacy module key during the Deputy Dean migration.
export const hasModuleAccess = (modules: string[], name: string) =>
  modules.includes(name) || (name === 'deputy-dean' && modules.includes('zamdekan'));

export const getUserModules = async () => {
  const token = (await cookies()).get(TOKEN_COOKIE_NAME)?.value;
  const payload = token ? getJWTPayload<CampusJwtPayload>(token) : null;

  return payload?.modules ?? [];
};
