import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';

interface Props<T> {
  rows: T[];
  children: (rows: T[], offset: number) => ReactNode;
}

export const BravoRows = <T,>({ rows, children }: Props<T>) => {
  const t = useTranslations('private.bravo-vk');
  const [page, setPage] = useState(0);
  const current = Math.min(page, Math.max(0, Math.ceil(rows.length / PAGE_SIZE_DEFAULT) - 1));
  const start = current * PAGE_SIZE_DEFAULT;
  const end = start + PAGE_SIZE_DEFAULT;
  return (
    <>
      {children(rows.slice(start, end), start)}
      {rows.length > PAGE_SIZE_DEFAULT && (
        <div className="mt-4 flex items-center gap-3">
          <Button variant="secondary" disabled={!current} onClick={() => setPage(current - 1)}>
            {t('previous')}
          </Button>
          {start + 1}–{Math.min(end, rows.length)} / {rows.length}
          <Button variant="secondary" disabled={end >= rows.length} onClick={() => setPage(current + 1)}>
            {t('next')}
          </Button>
        </div>
      )}
    </>
  );
};
