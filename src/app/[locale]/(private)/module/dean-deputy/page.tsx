import { getTranslations } from 'next-intl/server';

import { getDeputyDeanGroups } from '@/actions/dean-deputy.actions';
import { DeputyDeanGroupsTable } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-groups-table';
import { DeputyDeanTabs } from '@/app/[locale]/(private)/module/dean-deputy/components/dean-deputy-tabs';
import { Paragraph } from '@/components/typography';
import { LocaleProps } from '@/types/locale-props';

const INTL_NAMESPACE = 'private.dean-deputy';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('sections.groups') };
}

export default async function DeputyDeanPage() {
  const [items, t] = await Promise.all([getDeputyDeanGroups(), getTranslations(INTL_NAMESPACE)]);

  return (
    <DeputyDeanTabs pageTitle={t('sections.groups')} section="groups" root>
      {items ? (
        <DeputyDeanGroupsTable groups={items} />
      ) : (
        <Paragraph className="my-0 py-12 text-center text-muted-foreground">{t('accessDenied')}</Paragraph>
      )}
    </DeputyDeanTabs>
  );
}
