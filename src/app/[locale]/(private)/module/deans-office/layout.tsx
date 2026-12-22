import { getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { type LocaleProps } from '@/types/locale-props';

import { DeansOfficeNavigation } from './components/deans-office-navigation';
import { INTL_NAMESPACE } from './constants';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

export default async function DeansOfficeLayout({ children }: { children: ReactNode }) {
  return (
    <DeansOfficeNavigation>
      <Card className="flex min-w-0 flex-col gap-6 p-4 sm:p-6">{children}</Card>
    </DeansOfficeNavigation>
  );
}
