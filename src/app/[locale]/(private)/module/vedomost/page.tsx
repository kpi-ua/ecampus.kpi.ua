import { getTranslations } from 'next-intl/server';

import { getLecturerSessionSheets } from '@/actions/lecturer-session.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1 } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { type LocaleProps } from '@/types/locale-props';

import { LecturerSheetsTable } from './components/lecturer-sheets-table';
import { LECTURER_SESSION_NAMESPACE } from './constants';

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: LECTURER_SESSION_NAMESPACE });
  return { title: t('title') };
}

export default async function LecturerSessionPage() {
  const [sheets, t] = await Promise.all([getLecturerSessionSheets(), getTranslations(LECTURER_SESSION_NAMESPACE)]);

  return (
    <SubLayout pageTitle={t('title')} className="block">
      <Heading1 className="mt-0 mb-6 text-3xl leading-tight lg:text-4xl">{t('title')}</Heading1>
      <Card className="min-w-0 rounded-3xl p-4 sm:p-6">
        <LecturerSheetsTable sheets={sheets} />
      </Card>
    </SubLayout>
  );
}
