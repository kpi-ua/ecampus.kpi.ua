import { useTranslations } from 'next-intl';
import { dash } from 'radash';

import { EMPTY_VALUE } from '@/lib/constants/common';
import { type AssessmentType } from '@/types/enums/session/assessment-type';

interface Props {
  type: AssessmentType | null;
  name: string | null;
}

export const AssessmentName = ({ type, name }: Props) => {
  const t = useTranslations('global.enums.assessment-type');

  return <>{type ? t(dash(type)) : name || EMPTY_VALUE}</>;
};
