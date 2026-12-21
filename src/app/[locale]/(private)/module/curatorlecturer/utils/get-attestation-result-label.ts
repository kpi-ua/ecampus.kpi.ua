import { ATTESTATION_RESULT } from '../constants';
import { CuratorAttestationResult } from '../types';

export const getAttestationResultLabel = (result: CuratorAttestationResult) => {
  switch (result) {
    case ATTESTATION_RESULT.Attested:
      return 'attested';
    case ATTESTATION_RESULT.NotAttested:
      return 'not-attested';
    case ATTESTATION_RESULT.NotStudying:
      return 'not-studying';
    default:
      return 'missing';
  }
};
