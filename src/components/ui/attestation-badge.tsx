import { type ReactNode } from 'react';

import { Badge, type BadgeProps } from '@/components/ui/badge';
import { AttestationResult } from '@/types/enums/attestation-result';

interface Props {
  result: AttestationResult;
  className?: string;
  children: ReactNode;
}

const variants = {
  [AttestationResult.Attested]: 'success',
  [AttestationResult.NotAttested]: 'error',
  [AttestationResult.NotStudying]: 'default',
} satisfies Record<AttestationResult, BadgeProps['variant']>;

export const AttestationBadge = ({ result, className, children }: Props) => (
  <Badge variant={variants[result]} className={className}>
    {children}
  </Badge>
);
