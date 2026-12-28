import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Card } from '@/components/ui/card';

import { BravoVkContent } from './page.content';

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateMetadata = async ({ params }: Props) => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'global.modules' });
  return { title: t('bravook') };
};

export default async function BravoVkPage() {
  if (process.env.APP_ENV !== 'development') {
    notFound();
  }
  const modules = await getTranslations('global.modules');
  return (
    <SubLayout pageTitle={modules('bravook')}>
      <Card className="col-span-full min-w-0 p-4 sm:p-6">
        <BravoVkContent />
      </Card>
    </SubLayout>
  );
}
