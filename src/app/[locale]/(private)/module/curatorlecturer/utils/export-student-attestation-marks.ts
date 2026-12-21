import queryString from 'query-string';

import { saveAsBlob } from '@/lib/save-as-blob';

import { CuratorAttestationParams } from '../types';

export const exportStudentAttestationMarks = async (groupId: number, params: CuratorAttestationParams) => {
  const query = queryString.stringify({ ...params }, { skipEmptyString: true, skipNull: true });
  const response = await fetch(`/api/curatorlecturer/groups/${groupId}/attestations/marks/export?${query}`);

  if (!response.ok) {
    throw new Error(`Failed to export attestation marks: ${response.status}`);
  }

  await saveAsBlob(response, 'attestation-marks.csv');
};
