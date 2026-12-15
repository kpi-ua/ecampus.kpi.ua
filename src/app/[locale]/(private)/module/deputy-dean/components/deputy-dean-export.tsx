'use client';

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
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Button variant="secondary" size="small" className="ml-auto" disabled={rows.length < 2} onClick={download}>
      <Download />
      {t('export')}
    </Button>
  );
};
