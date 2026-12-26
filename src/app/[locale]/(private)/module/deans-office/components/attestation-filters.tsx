import { getTranslations } from 'next-intl/server';

import { type EntityIdName } from '@/types/models/entity-id-name';

import { INTL_NAMESPACE } from '../constants';
import { DeansOfficeSelect } from './deans-office-select';

interface Props {
  semester: number;
  periodTypeId: number | null;
  periodTypes: EntityIdName[];
}
export async function AttestationFilters({ semester, periodTypeId, periodTypes }: Props) {
  const t = await getTranslations(INTL_NAMESPACE);
  return (
    <>
      <DeansOfficeSelect
        name="semester"
        value={semester}
        label={t('semester')}
        options={[
          { id: 1, name: t('firstSemester') },
          { id: 2, name: t('secondSemester') },
        ]}
      />
      <DeansOfficeSelect name="periodTypeId" value={periodTypeId} label={t('attestation')} options={periodTypes} />
    </>
  );
}
