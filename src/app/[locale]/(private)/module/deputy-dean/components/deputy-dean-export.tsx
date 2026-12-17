'use client';

import saveAs from 'file-saver';
import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

interface Props {
  name: string;
  rows: (string | number | null)[][];
}

export const DeputyDeanExport = ({ name, rows }: Props) => {
  const t = useTranslations('private.deputy-dean');
  const download = () => {
    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? '');
            const safe = typeof value === 'string' && /^\s*[=+@-]/.test(text) ? "'" + text : text;
            return '"' + safe.replaceAll('"', '""') + '"';
          })
          .join(';'),
      )
      .join('\r\n');
    saveAs(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }), name + '.csv');
  };
  return (
    <Button variant="secondary" size="small" className="ml-auto" disabled={rows.length < 2} onClick={download}>
      <Download />
      {t('export')}
    </Button>
  );
};
