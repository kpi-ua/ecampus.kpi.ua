import { getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { type LocaleProps } from '@/types/locale-props';

import { DeansOfficeNavigation } from './components/deans-office-navigation';
import { INTL_NAMESPACE } from './constants';
import { loadDeansOfficeOptions } from './load-filters';

async function getPageTitle(locale?: string) {
  const [t, { faculties }] = await Promise.all([
    locale ? getTranslations({ locale, namespace: INTL_NAMESPACE }) : getTranslations(INTL_NAMESPACE),
    loadDeansOfficeOptions(),
  ]);
  const facultyNames = faculties.map(({ name }) => name).join(', ');
  return facultyNames ? `${t('title')} — ${facultyNames}` : t('title');
}

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  return { title: await getPageTitle(locale) };
}

export default async function DeansOfficeLayout({ children }: { children: ReactNode }) {
  return (
    <DeansOfficeNavigation title={await getPageTitle()}>
      <Card className="flex min-w-0 flex-col gap-6 p-4 sm:p-6">{children}</Card>
    </DeansOfficeNavigation>
  );
}
