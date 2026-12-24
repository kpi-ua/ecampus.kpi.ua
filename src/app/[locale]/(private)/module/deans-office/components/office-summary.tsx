import { getTranslations } from 'next-intl/server';
import { type ReactNode } from 'react';

import { Heading3 } from '@/components/typography';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { INTL_NAMESPACE } from '../constants';

interface Props {
  title: string;
  faculties: EntityIdName[];
  children?: ReactNode;
  counts?: { groups: number; students: number };
}

export async function OfficeSummary({ title, faculties, children, counts }: Props) {
  const t = await getTranslations(INTL_NAMESPACE);
  const details = [{ value: faculties.map((f) => f.name).join(', '), label: t('faculty') }];
  if (counts) {
    details.push(
      { value: String(counts.groups), label: t('facultyGroups') },
      { value: String(counts.students), label: t('facultyStudents') },
    );
  }
  return (
    <>
      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 max-sm:flex max-sm:flex-wrap">
        <Heading3 className="text-2xl max-sm:w-full">{title}</Heading3>
        {children}
      </div>
      <div className="flex flex-wrap gap-y-3 divide-x text-sm">
        {details.map(({ value, label }) => (
          <div key={label} className="flex flex-col gap-1 px-6 first:pl-2">
            <span className="font-semibold">{value}</span>
            <span className="text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </>
  );
}
