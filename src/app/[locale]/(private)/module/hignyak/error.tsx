'use client';

import { useTranslations } from 'next-intl';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Paragraph } from '@/components/typography';
import { Card } from '@/components/ui/card';

import { DsrNavigation } from './components/dsr-navigation';

export default function Error() {
  const title = useTranslations('global.modules');
  const error = useTranslations('global.server-error');

  return (
    <SubLayout pageTitle={title('hignyak')}>
      <Card className="col-span-full flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        <DsrNavigation />
        <Paragraph className="my-0" role="alert">
          {error('description')}
        </Paragraph>
      </Card>
    </SubLayout>
  );
}
