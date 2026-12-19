import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getLmsJournalState } from '@/actions/lms-sync.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';

import { INTL_NAMESPACE, LMS_SYNC_PATH } from '../constants';
import { LmsSync } from './components/lms-sync';
import { oldJournalUrl } from './utils/old-journal-url';

interface Props {
  params: Promise<{ locale: string; journalId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });

  return { title: t('title') };
}

export default async function LmsSyncPage({ params }: Props) {
  const { journalId } = await params;
  const id = Number(journalId);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const [state, t] = await Promise.all([getLmsJournalState(id), getTranslations(INTL_NAMESPACE)]);

  if (!state.ok) {
    return (
      <SubLayout pageTitle={t('title')} className="block">
        <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('title')}</Heading1>
        <Paragraph className="mt-3 text-muted-foreground">{t(`error.${state.error}`)}</Paragraph>
      </SubLayout>
    );
  }

  return (
    <SubLayout pageTitle={t('title')} className="block">
      <div className="mb-4 flex flex-wrap gap-2">
        <Button asChild variant="tertiary" size="small" icon={<ArrowLeft />}>
          <Link href={LMS_SYNC_PATH}>{t('journals.all')}</Link>
        </Button>
        <Button asChild variant="tertiary" size="small">
          <a href={oldJournalUrl(state.data.monitoringId)}>{t('back-to-journal')}</a>
        </Button>
      </div>
      <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('title')}</Heading1>
      <Paragraph className="mt-3 mb-6 max-w-2xl text-sm text-muted-foreground">{t('description')}</Paragraph>
      <LmsSync state={state.data} />
    </SubLayout>
  );
}
