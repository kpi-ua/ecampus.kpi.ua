import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { DeanEmployeeStatus } from '@/types/enums/dean-employee-status';

export const EmployeeStatusBadge = ({ status }: { status: DeanEmployeeStatus | null }) => {
  const t = useTranslations('private.dean.employeeStatuses');

  switch (status) {
    case DeanEmployeeStatus.Updated:
      return (
        <Badge variant="blue" className="border border-current">
          {t('updated')}
        </Badge>
      );
    case DeanEmployeeStatus.Created:
      return (
        <Badge variant="success" className="border">
          {t('created')}
        </Badge>
      );
    default:
      return EMPTY_VALUE;
  }
};
