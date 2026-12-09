import { getTranslations } from 'next-intl/server';
import React from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading1 } from '@/components/typography';

interface Props {
  children: React.ReactNode;
}

export default async function AttestationResultsLayout({ children }: Props) {
  const t = await getTranslations('private.attestation-results');
  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-full max-w-[1320px] min-w-0">
        <Heading1 className="text-3xl leading-tight lg:text-4xl lg:leading-tight">{t('title')}</Heading1>
        <Description className="my-0 mt-3 mb-4 max-w-[680px]">{t('subtitle')}</Description>
        {children}
      </div>
    </SubLayout>
  );
}
