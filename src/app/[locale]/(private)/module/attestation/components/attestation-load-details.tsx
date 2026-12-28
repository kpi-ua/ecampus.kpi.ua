import { getTranslations } from 'next-intl/server';

interface Props {
  studyYear: string;
  semester: number;
  group: string;
  responsibleLecturer: string;
}

export const AttestationLoadDetails = async ({ studyYear, semester, group, responsibleLecturer }: Props) => {
  const t = await getTranslations('private.lecturer-attestation');
  const details = [
    { label: t('study-year'), value: studyYear },
    { label: t('semester'), value: t('semester-value', { semester }) },
    { label: t('group'), value: group },
    { label: t('responsible'), value: responsibleLecturer },
  ];

  return (
    <dl className="flex flex-wrap gap-y-3 text-sm">
      {details.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse border-r px-5 first:pl-0 last:border-r-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
};
