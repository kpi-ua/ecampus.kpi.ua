import { getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';

interface Props {
  children: ReactNode;
  studentName?: string;
}

export const SessionAdministrationContent = async ({ children, studentName }: Props) => {
  const t = await getTranslations('private.session-administration');

  return (
    <SubLayout
      pageTitle={studentName ?? t('title')}
      breadcrumbs={studentName ? [['/module/vedomostadmin', t('title')]] : undefined}
      className="block"
    >
      <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('title')}</Heading1>
      <Paragraph className="mt-3 mb-6 max-w-2xl text-sm text-muted-foreground">{t('description')}</Paragraph>
      <Card className="flex min-w-0 flex-col gap-6 rounded-3xl p-4 sm:p-6">{children}</Card>
    </SubLayout>
  );
};
