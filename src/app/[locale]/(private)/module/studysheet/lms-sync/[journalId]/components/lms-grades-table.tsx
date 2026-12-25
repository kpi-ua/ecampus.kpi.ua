'use client';

import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LmsGradeChange, LmsPreviewGrade } from '@/types/models/lms-sync';

const CHANGE_VARIANT: Record<LmsGradeChange, 'success' | 'blue' | 'orange' | 'neutral' | 'red'> = {
  Unchanged: 'neutral',
  New: 'success',
  Changed: 'blue',
  KeptManualEdit: 'orange',
  NoGrade: 'neutral',
  Cleared: 'red',
};

export const LmsGradesTable = ({ grades }: { grades: LmsPreviewGrade[] }) => {
  const t = useTranslations('private.lms-sync.grades');

  if (grades.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('student')}</TableHead>
          <TableHead>{t('current')}</TableHead>
          <TableHead>{t('proposed')}</TableHead>
          <TableHead>{null}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {grades.map((grade) => (
          <TableRow key={grade.personalityId}>
            <TableCell>{grade.fullName}</TableCell>
            <TableCell>{grade.current ?? '—'}</TableCell>
            <TableCell className="font-semibold">{grade.proposed ?? '—'}</TableCell>
            <TableCell>
              <Badge variant={CHANGE_VARIANT[grade.change]}>{t(`change.${grade.change}`)}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
