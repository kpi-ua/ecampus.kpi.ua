import { getLocale } from 'next-intl/server';

import { redirect } from '@/i18n/routing';

import { getDsrSheetsPath } from './sheet-routes';

export default async function Page() {
  return redirect({ href: getDsrSheetsPath('exam'), locale: await getLocale() });
}
