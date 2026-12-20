import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getSessionAccounts, getUserDetails } from '@/actions/auth.actions';
import { SettingsForm } from '@/app/[locale]/(private)/settings/settings-form';
import { Description, Heading2 } from '@/components/typography';
import { LocaleProps } from '@/types/locale-props';

import { SubLayout } from '../sub-layout';
import { EndSessions } from './end-sessions';

const INTL_NAMESPACE = 'private.settings';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;

  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });

  return {
    title: t('title'),
  };
}

export default async function SettingsPage() {
  const t = await getTranslations(INTL_NAMESPACE);
  const user = await getUserDetails();
  const sessionAccounts = await getSessionAccounts();

  if (!user) {
    notFound();
  }

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-6">
        <Heading2>{t('title')}</Heading2>
        <Description>{t('subtitle')}</Description>
        <SettingsForm user={user} />
        {sessionAccounts && !sessionAccounts.onBehalf && <EndSessions />}
      </div>
    </SubLayout>
  );
}
