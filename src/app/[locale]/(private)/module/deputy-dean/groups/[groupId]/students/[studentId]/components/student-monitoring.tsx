'use client';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { getDeputyDeanGradeJournal } from '@/actions/deputy-dean.actions';
import { StudentJournalTable } from '@/app/[locale]/(private)/module/dean/(directory)/students/[studentId]/components/student-journal-table';
import { StudentMonitoringTable } from '@/app/[locale]/(private)/module/dean/(directory)/students/[studentId]/components/student-monitoring-table';
import { Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { StudentMonitoringSheet } from '@/types/models/dean';
interface Props {
  studentId: number;
  sheets: StudentMonitoringSheet[];
}
export const StudentMonitoring = ({ studentId, sheets }: Props) => {
  const t = useTranslations('private.deputy-dean');
  const [sheet, setSheet] = useState<StudentMonitoringSheet | null>(null);
  const journal = useQuery({
    queryKey: ['deputy-dean-journal', studentId, sheet?.sheetId],
    queryFn: () => (sheet ? getDeputyDeanGradeJournal(studentId, sheet.sheetId) : null),
    enabled: !!sheet,
    retry: false,
  });
  const marks = journal.data?.data?.marks;
  const handleBack = () => setSheet(null);
  if (sheet) {
    return (
      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="small" variant="secondary" onClick={handleBack}>
            <ChevronLeft />
            {t('back')}
          </Button>
          <Heading4>
            {t('journal')} · {sheet.discipline}
          </Heading4>
        </div>
        {marks ? (
          <StudentJournalTable marks={marks} />
        ) : (
          <Paragraph className="text-center text-muted-foreground">
            {journal.isPending ? t('loading') : t(journal.data?.error ?? 'loadFailed')}
          </Paragraph>
        )}
      </div>
    );
  }
  return <StudentMonitoringTable sheets={sheets} studentId={studentId} onSelect={setSheet} />;
};
