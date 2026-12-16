import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/i18n/routing';

interface Props {
  children: ReactNode;
  /** The last breadcrumb; the module's title when omitted. */
  pageTitle?: string;
  /** Crumbs between the module and the current page, as [href, title]; the module's crumb is added here. */
  breadcrumbs?: string[][];
  /** Where the module's crumb leads, with the list's filters; the module's crumb is shown only with it. */
  listHref?: string;
  back?: { href: string; label: 'backToSheets' | 'backToLecturer' | 'backToStudents' };
}

export const SessionAdministrationContent = async ({
  children,
  pageTitle,
  breadcrumbs = [],
  listHref,
  back,
}: Props) => {
  const t = await getTranslations('private.session-administration');

  return (
    <SubLayout
      pageTitle={pageTitle ?? t('title')}
      breadcrumbs={listHref ? [[listHref, t('title')], ...breadcrumbs] : undefined}
      className="block"
    >
      <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('title')}</Heading1>
      <Paragraph className="mt-3 mb-6 max-w-2xl text-sm text-muted-foreground">{t('description')}</Paragraph>
      <Card className="flex min-w-0 flex-col gap-6 rounded-3xl p-4 sm:p-6">
        {back && (
          <Button asChild variant="tertiary" size="small" icon={<ArrowLeft />} className="self-start">
            <Link href={back.href}>{t(back.label)}</Link>
          </Button>
        )}
        {children}
      </Card>
    </SubLayout>
  );
};
