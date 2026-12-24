import queryString from 'query-string';

import { saveAsBlob } from '@/lib/save-as-blob';

import { CuratorAttestationParams } from '../types';

export type AttestationExportKind = 'students' | 'marks' | 'disciplines';

export const exportAttestations = async (
  kind: AttestationExportKind,
  groupId: number,
  params: CuratorAttestationParams,
) => {
  const query = queryString.stringify({ ...params }, { skipEmptyString: true, skipNull: true });
  const response = await fetch(`/api/curatorlecturer/groups/${groupId}/attestations/${kind}/export?${query}`);

  if (!response.ok) {
    throw new Error(`Failed to export attestation ${kind}: ${response.status}`);
  }

  await saveAsBlob(response, `attestations-${kind}.csv`);
};
