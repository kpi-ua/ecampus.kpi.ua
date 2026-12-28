import { getTranslations } from 'next-intl/server';

import { getLmsJournals } from '@/actions/lms-sync.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';

import { LmsJournalsTable } from './components/lms-journals-table';
import { INTL_NAMESPACE } from './constants';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });

  return { title: t('title') };
}

export default async function LmsJournalsPage() {
  const [journals, t] = await Promise.all([getLmsJournals(), getTranslations(INTL_NAMESPACE)]);

  return (
    <SubLayout pageTitle={t('title')} className="block">
      <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('title')}</Heading1>
      <Paragraph className="mt-3 mb-6 max-w-2xl text-sm text-muted-foreground">{t('journals.description')}</Paragraph>
      {journals.ok ? (
        <LmsJournalsTable journals={journals.data} />
      ) : (
        <Paragraph className="text-muted-foreground">{t(`error.${journals.error}`)}</Paragraph>
      )}
    </SubLayout>
  );
}
