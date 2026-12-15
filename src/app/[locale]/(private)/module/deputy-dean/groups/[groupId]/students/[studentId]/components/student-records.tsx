import { getTranslations } from 'next-intl/server';

import { StudentRecord } from '@/app/[locale]/(private)/module/deputy-dean/types';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TabsContent } from '@/components/ui/tabs';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';

import { StudentMonitoring } from './student-monitoring';

interface Props {
  record: StudentRecord;
  studentId: number;
}
export const StudentRecords = async ({ record, studentId }: Props) => {
  const t = await getTranslations('private.deputy-dean');
  const variants = { attested: 'success', notAttested: 'error', notStudying: 'neutral' } as const;
  return (
    <>
      <TabsContent value="surveys" className="mt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('year')}</TableHead>
              <TableHead>{t('survey')}</TableHead>
              <TableHead>{t('columns.employee')}</TableHead>
              <TableHead>{t('date')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {record.surveys.map((row, i) => (
              <TableRow key={i}>
                <TableCell>{row.studyYear}</TableCell>
                <TableCell>{row.survey}</TableCell>
                <TableCell>{row.lecturer}</TableCell>
                <TableCell>{formatDate(row.submittedAt) || EMPTY_VALUE}</TableCell>
              </TableRow>
            ))}
            {!record.surveys.length && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  {t('empty')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TabsContent>
      <TabsContent value="calendar" className="mt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('year')}</TableHead>
              <TableHead>{t('columns.semester')}</TableHead>
              <TableHead>{t('columns.discipline')}</TableHead>
              <TableHead>{t('columns.employee')}</TableHead>
              <TableHead>{t('assessment')}</TableHead>
              <TableHead>{t('result')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {record.attestations.map((row, i) => (
              <TableRow key={i}>
                <TableCell>{row.studyYear}</TableCell>
                <TableCell>{row.semester}</TableCell>
                <TableCell>{row.discipline}</TableCell>
                <TableCell>{row.lecturer}</TableCell>
                <TableCell>{row.assessment}</TableCell>
                <TableCell>
                  {row.result ? (
                    <Badge variant={variants[row.result]} className="border">
                      {t(row.result)}
                    </Badge>
                  ) : (
                    EMPTY_VALUE
                  )}
                </TableCell>
              </TableRow>
            ))}
            {!record.attestations.length && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  {t('empty')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TabsContent>
      <TabsContent value="monitoring" className="mt-6">
        <StudentMonitoring studentId={studentId} sheets={record.monitoringSheets} />
      </TabsContent>
    </>
  );
};
