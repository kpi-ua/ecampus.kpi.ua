import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { type ComponentProps, type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/i18n/routing';

interface Props {
  children: ReactNode;
  studentName?: string;
  backHref?: ComponentProps<typeof Link>['href'];
}

export const SessionAdministrationContent = async ({ children, studentName, backHref }: Props) => {
  const t = await getTranslations('private.session-administration');

  return (
    <SubLayout
      pageTitle={studentName ?? t('title')}
      breadcrumbs={studentName ? [['/module/vedomostadmin', t('title')]] : undefined}
      className="block"
    >
      <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('title')}</Heading1>
      <Paragraph className="mt-3 mb-6 max-w-2xl text-sm text-muted-foreground">{t('description')}</Paragraph>
      <Card className="flex min-w-0 flex-col gap-6 rounded-3xl p-4 sm:p-6">
        {backHref && (
          <Button asChild variant="tertiary" size="small" icon={<ArrowLeft />} className="self-start">
            <Link href={backHref}>{t(studentName ? 'backToStudents' : 'backToSheets')}</Link>
          </Button>
        )}
        {children}
      </Card>
    </SubLayout>
  );
};
