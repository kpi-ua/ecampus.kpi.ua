'use client';

import { stringify } from 'csv-stringify/browser/esm/sync';
import saveAs from 'file-saver';
import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { CSV_OPTIONS } from '@/lib/constants/csv';

interface Props {
  name: string;
  rows: (string | number | null)[][];
}

export const DeputyDeanExport = ({ name, rows }: Props) => {
  const t = useTranslations('private.deputy-dean');
  const download = () => {
    const csv = stringify(rows, CSV_OPTIONS);
    saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8' }), name + '.csv');
  };
  return (
    <Button variant="secondary" size="small" className="ml-auto" disabled={rows.length < 2} onClick={download}>
      <Download />
      {t('export')}
    </Button>
  );
};
