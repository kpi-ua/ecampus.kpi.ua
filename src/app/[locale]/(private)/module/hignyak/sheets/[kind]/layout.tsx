import { getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Card } from '@/components/ui/card';
import { dsrSheetKinds } from '@/types/models/dsr-sheets';

import { DsrNavigation } from '../../components/dsr-navigation';
import { DsrTabs } from '../../components/dsr-tabs';
import { getDsrSheetsPath, getSheetKind } from '../sheet-routes';

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ kind: string }> }) {
  const kind = getSheetKind((await params).kind);
  const t = await getTranslations('private.dsr-reporting');

  return (
    <SubLayout pageTitle={t('sheets')}>
      <Card className="col-span-full flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        <DsrNavigation activeTab="sheets" />
        <DsrTabs
          activeTab={kind}
          tabs={dsrSheetKinds.map((value) => ({
            value,
            label: t(value === 'exam' ? 'examSheets' : 'practiceSheets'),
            href: getDsrSheetsPath(value),
          }))}
        />
        {children}
      </Card>
    </SubLayout>
  );
}
