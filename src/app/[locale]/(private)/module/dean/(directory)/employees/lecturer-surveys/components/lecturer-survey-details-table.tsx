import { getLocale, getTranslations } from 'next-intl/server';

import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatNumber } from '@/lib/utils';
import { type LecturerSurvey } from '@/types/models/dean';

export async function LecturerSurveyDetailsTable({
  details,
  lecturer,
}: {
  details: LecturerSurvey[];
  lecturer: string;
}) {
  const t = await getTranslations('private.dean');
  const locale = await getLocale();
  const score = (value: number) => formatNumber(value, 2, locale);
  return (
    <Table aria-label={lecturer}>
      <TableHeader>
        <TableRow>
          <TableHead>{t('studyYear')}</TableHead>
          <TableHead>{t('survey')}</TableHead>
          <TableHead>{t('course')}</TableHead>
          <TableHead>{t('criterion')}</TableHead>
          <TableHead>{t('responses')}</TableHead>
          <TableHead>{t('average')}</TableHead>
          <TableHead>{t('weightedAverage')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <Show when={details.length > 0} fallback={<TableEmptyRow colSpan={7}>{t('empty')}</TableEmptyRow>}>
          {details.map((row, index) => (
            <TableRow key={index} className="bg-neutral-50">
              <TableCell>{row.studyYear ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.survey ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.course ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.criterion ?? EMPTY_VALUE}</TableCell>
              <TableCell>{row.responses ?? EMPTY_VALUE}</TableCell>
              <TableCell>
                {row.average === null ? (
                  EMPTY_VALUE
                ) : (
                  <Badge variant="default" className="border">
                    {score(row.average)}
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                {row.weightedAverage === null ? (
                  EMPTY_VALUE
                ) : (
                  <Badge variant="default" className="border">
                    {score(row.weightedAverage)}
                  </Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </Show>
      </TableBody>
    </Table>
  );
}
