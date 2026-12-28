'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { getDeputyDeanGradeJournal } from '@/actions/dean-deputy.actions';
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
  const t = useTranslations('private.dean-deputy');
  const [selectedSheet, setSelectedSheet] = useState<StudentMonitoringSheet | null>(null);
  const journalQuery = useQuery({
    queryKey: ['dean-deputy-journal', studentId, selectedSheet?.sheetId],
    queryFn: () => (selectedSheet ? getDeputyDeanGradeJournal(studentId, selectedSheet.sheetId) : null),
    enabled: !!selectedSheet,
    retry: false,
  });
  const journalMarks = journalQuery.data?.data?.marks;
  const handleBackToSheets = () => setSelectedSheet(null);
  if (selectedSheet) {
    return (
      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="small" variant="secondary" onClick={handleBackToSheets}>
            <ChevronLeft />
            {t('back')}
          </Button>
          <Heading4>
            {t('journal')} · {selectedSheet.discipline}
          </Heading4>
        </div>
        {journalMarks ? (
          <StudentJournalTable marks={journalMarks} />
        ) : (
          <Paragraph className="text-center text-muted-foreground">
            {journalQuery.isPending ? t('loading') : t(journalQuery.data?.error ?? 'loadFailed')}
          </Paragraph>
        )}
      </div>
    );
  }
  return <StudentMonitoringTable sheets={sheets} studentId={studentId} onSelect={setSelectedSheet} />;
};
