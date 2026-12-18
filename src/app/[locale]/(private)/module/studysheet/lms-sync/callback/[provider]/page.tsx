import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1 } from '@/components/typography';
import { LmsProvider } from '@/types/models/lms-sync';

import { INTL_NAMESPACE } from '../../constants';
import { LmsCallback } from './lms-callback';

const PROVIDERS: LmsProvider[] = ['GoogleClassroom'];

interface Props {
  params: Promise<{ locale: string; provider: string }>;
  searchParams: Promise<{ code?: string; state?: string; error?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });

  return { title: t('callback.title') };
}

/**
 * The platform's consent page returns the teacher here (the redirect URI registered with it). The code is exchanged
 * by the API; the teacher then goes back to the journal the consent was asked from.
 */
export default async function LmsCallbackPage({ params, searchParams }: Props) {
  const [{ provider }, { code, state }, t] = await Promise.all([params, searchParams, getTranslations(INTL_NAMESPACE)]);

  if (!PROVIDERS.includes(provider as LmsProvider)) {
    notFound();
  }

  return (
    <SubLayout pageTitle={t('callback.title')} className="block">
      <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('callback.title')}</Heading1>
      <LmsCallback
        provider={provider as LmsProvider}
        code={code}
        state={state}
        journalsUrl={`${process.env.OLD_CAMPUS_URL}/tutor/index.php?mode=studysheet`}
      />
    </SubLayout>
  );
}
