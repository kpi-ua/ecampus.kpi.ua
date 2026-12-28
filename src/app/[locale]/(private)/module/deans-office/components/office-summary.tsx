import { getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { Heading3 } from '@/components/typography';

import { INTL_NAMESPACE } from '../constants';

interface Props {
  title: string;
  children?: ReactNode;
  counts?: { groups: number; students: number };
}

export async function OfficeSummary({ title, children, counts }: Props) {
  const t = await getTranslations(INTL_NAMESPACE);

  return (
    <>
      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 max-sm:flex max-sm:flex-wrap">
        <Heading3 className="text-2xl max-sm:w-full">{title}</Heading3>
        {children}
      </div>
      {counts && (
        <div className="flex flex-wrap gap-y-3 divide-x text-sm">
          <div className="flex flex-col gap-1 pr-6 pl-2">
            <span className="font-semibold">{counts.groups}</span>
            <span className="text-muted-foreground">{t('facultyGroups')}</span>
          </div>
          <div className="flex flex-col gap-1 px-6">
            <span className="font-semibold">{counts.students}</span>
            <span className="text-muted-foreground">{t('facultyStudents')}</span>
          </div>
        </div>
      )}
    </>
  );
}
