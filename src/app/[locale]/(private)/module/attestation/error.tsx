'use client';

import { useTranslations } from 'next-intl';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Props {
  retry: () => void;
}

export default function Error({ retry }: Props) {
  const t = useTranslations('private.lecturer-attestation');

  return (
    <SubLayout pageTitle={t('title')}>
      <Card className="col-span-full flex flex-col items-start gap-4 p-6">
        <Heading1>{t('title')}</Heading1>
        <Paragraph className="my-0" role="alert">
          {t('load-error')}
        </Paragraph>
        <Button onClick={retry}>{t('retry')}</Button>
      </Card>
    </SubLayout>
  );
}
