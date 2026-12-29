import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import type { LocaleProps } from '@/types/locale-props';

import { BravoNavigation } from './components/bravo-navigation';

export const generateMetadata = async ({ params }: LocaleProps) => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'global.modules' });
  return { title: t('bravook') };
};

export default function BravoVkLayout({ children }: { children: ReactNode }) {
  if (process.env.APP_ENV !== 'development') {
    notFound();
  }
  return <BravoNavigation>{children}</BravoNavigation>;
}
