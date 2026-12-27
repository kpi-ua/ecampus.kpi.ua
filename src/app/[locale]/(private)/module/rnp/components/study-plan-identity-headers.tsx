import { useTranslations } from 'next-intl';

import { TableHead } from '@/components/ui/table';

export const StudyPlanIdentityHeaders = ({ rowSpan }: { rowSpan: number }) => {
  const t = useTranslations('private.rnp.columns');
  return (
    <>
      <TableHead scope="col" rowSpan={rowSpan}>
        {t('number')}
      </TableHead>
      <TableHead scope="col" rowSpan={rowSpan} className="min-w-48">
        {t('discipline')}
      </TableHead>
      <TableHead scope="col" rowSpan={rowSpan} className="min-w-36">
        {t('department')}
      </TableHead>
    </>
  );
};
