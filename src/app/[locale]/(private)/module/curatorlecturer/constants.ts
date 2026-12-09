import { AttestationResult } from '@/types/enums/attestation-result';

import type { CuratorAttestationTotals } from './types';

export const CURATOR_ADMIN_MODULE = 'kurator';

export const GROUP_FILTERS = ['course', 'educationLevel', 'studyForm'] as const;

export const GROUP_FILTER_LABELS: Record<string, Readonly<Record<string, string>>> = {
  course: {},
  educationLevel: {
    Bachelor: 'Бакалавр',
    MasterProfessional: 'Магістр ОПП',
    MasterScientific: 'Магістр ОНП',
    PhD: 'Доктор філософії',
    Other: 'Інше',
  },
  studyForm: {
    None: 'Не вказано',
    Evening: 'Вечірня',
    FullTime: 'Денна',
    Remote: 'Дистанційна',
    Extern: 'Екстернат',
    Correspondence: 'Заочна',
    Shortened: 'Скорочена',
    OutOfPostgraduate: 'Поза аспірантурою',
    Other: 'Інше',
  },
};

export const ATTESTATION_RESULT = {
  Attested: 'a',
  NotAttested: 'na',
  NotStudying: 'nv',
  Missing: 'ov',
  Unset: null,
} as const;

export const ATTESTATION_COLUMNS = [
  { key: AttestationResult.Attested, label: 'attested', code: 'attested-code' },
  { key: 'missing', label: 'missing', code: 'missing-code' },
  { key: AttestationResult.NotAttested, label: 'not-attested', code: 'not-attested-code' },
  { key: AttestationResult.NotStudying, label: 'not-studying', code: 'not-studying-code' },
] as const satisfies readonly {
  key: keyof CuratorAttestationTotals;
  label: string;
  code: string;
}[];
