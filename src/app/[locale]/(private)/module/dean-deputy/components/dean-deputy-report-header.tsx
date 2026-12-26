import { ChevronLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { ReactNode } from 'react';

import { Heading3 } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';

import { DeputyDeanQuery } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';
interface Props {
  parent: DeputyDeanQuery;
  title: string;
  children?: ReactNode;
}
export const DeputyDeanReportHeader = async ({ parent, title, children }: Props) => {
  const t = await getTranslations('private.dean-deputy');
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button asChild variant="secondary" size="small">
        <Link href={getDeputyDeanReportPath(parent)}>
          <ChevronLeft />
          {t('back')}
        </Link>
      </Button>
      <Heading3>{title}</Heading3>
      {children}
    </div>
  );
};
