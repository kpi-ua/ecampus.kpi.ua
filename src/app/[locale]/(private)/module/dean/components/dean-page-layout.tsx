'use client';

import { useTranslations } from 'next-intl';
import { useSelectedLayoutSegments } from 'next/navigation';
import { type ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading1 } from '@/components/typography';

import { DeanTabs } from './dean-tabs';

const modulePath = '/module/dean';

export function DeanPageLayout({ children, studentName }: { children: ReactNode; studentName?: string }) {
  const t = useTranslations('private.dean');
  const [section, subsection] = useSelectedLayoutSegments();

  if (section === 'students' && subsection && !studentName) {
    return children;
  }

  const breadcrumbs = [[modulePath, t('title')]];
  let title = t('employees');

  if (section === 'students' || section === 'responsibilities') {
    title = t(section);
  }
  if (studentName) {
    breadcrumbs.push([`${modulePath}/students`, t('students')]);
    title = studentName;
  }

  return (
    <SubLayout pageTitle={title} breadcrumbs={breadcrumbs}>
      <div className="col-span-full grid w-full max-w-[1320px] min-w-0 gap-4">
        <Heading1 className="text-3xl leading-tight lg:text-[36px] lg:leading-tight">{t('title')}</Heading1>
        <DeanTabs section={studentName ? 'students' : section}>{children}</DeanTabs>
      </div>
    </SubLayout>
  );
}
