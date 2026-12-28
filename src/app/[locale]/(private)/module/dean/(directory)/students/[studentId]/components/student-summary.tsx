import { getTranslations } from 'next-intl/server';
import { dash } from 'radash';

import { EMPTY_VALUE } from '@/lib/constants/common';
import { StudyForm } from '@/types/enums/study-form';
import { type StudentRecord } from '@/types/models/dean';

interface Props {
  student: Pick<StudentRecord, 'course' | 'department' | 'groupName' | 'studyForm' | 'speciality' | 'specialityCode'>;
}

export const StudentSummary = async ({ student }: Props) => {
  const [t, tProfile, tStudyForm] = await Promise.all([
    getTranslations('private.dean'),
    getTranslations('private.profile.info'),
    getTranslations('global.enums.study-form'),
  ]);
  const studyForm = dash(student.studyForm ?? StudyForm.None);
  const fields = [
    {
      label: tProfile('education-form'),
      value: tStudyForm.has(studyForm) ? tStudyForm(studyForm) : EMPTY_VALUE,
    },
    {
      label: tProfile('speciality'),
      value: [student.speciality?.trim(), student.specialityCode?.trim()].filter(Boolean).join(' '),
    },
    { label: t('course'), value: student.course },
    { label: t('department'), value: student.department?.trim() },
    { label: t('group'), value: student.groupName?.trim() },
  ];

  return (
    <dl className="flex flex-wrap gap-y-3 text-sm">
      {fields.map(({ label, value }) => (
        <div
          key={label}
          className="flex min-w-0 flex-col-reverse border-l border-neutral-200 px-4 first:border-l-0 first:pl-0"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-semibold wrap-break-word">{value || EMPTY_VALUE}</dd>
        </div>
      ))}
    </dl>
  );
};
