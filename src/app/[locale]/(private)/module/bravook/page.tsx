import { redirect } from '@/i18n/routing';
import type { LocaleProps } from '@/types/locale-props';

import { sectionPaths } from './constants';

export default async function BravoVkPage({ params }: LocaleProps) {
  const { locale } = await params;
  return redirect({ href: sectionPaths.dictionaries, locale });
}
