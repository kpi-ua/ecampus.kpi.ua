import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { EMPTY_VALUE } from '@/lib/constants/common';

export const EmployeeStatusBadge = ({ status }: { status: string }) => {
  const t = useTranslations('private.dean.employeeStatuses');

  switch (status?.trim()) {
    case 'Оновлено':
      return (
        <Badge variant="blue" className="border border-current">
          {t('updated')}
        </Badge>
      );
    case 'Створено':
      return (
        <Badge variant="success" className="border">
          {t('created')}
        </Badge>
      );
    default:
      return status || EMPTY_VALUE;
  }
};
