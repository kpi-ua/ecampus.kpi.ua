'use client';
import { useTranslations } from 'next-intl';
import { useDeferredValue, useMemo } from 'react';

import { EmptyRow } from '@/app/[locale]/(private)/module/curatorlecturer/components/EmptyRow';
import { LoadingRow } from '@/app/[locale]/(private)/module/curatorlecturer/components/group-curator-view/shared/loading-row';
import { ATTESTATION_COLUMNS } from '@/app/[locale]/(private)/module/curatorlecturer/constants';
import { CuratorStudentAttestation } from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { filterAttestationResults } from '@/app/[locale]/(private)/module/curatorlecturer/utils/filter-attestation-results';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';

import { AttestationStudentRow } from './attestation-student-row';
interface Props {
  students: CuratorStudentAttestation[];
  search: string;
  onlyNotAttested: boolean;
  onlyRepeated: boolean;
  showRepeated: boolean;
  isFetching: boolean;
  isStudentExpanded: (studentId: number) => boolean;
  onStudentToggle: (studentId: number) => void;
}

export const AttestationStudentTable = ({
  students,
  search,
  onlyNotAttested,
  onlyRepeated,
  showRepeated,
  isFetching,
  isStudentExpanded,
  onStudentToggle,
}: Props) => {
  const t = useTranslations('private.curatorlecturer.group-curator');
  const colSpan = ATTESTATION_COLUMNS.length + 2 + Number(showRepeated);
  const deferredSearch = useDeferredValue(search);
  const filteredStudents = useMemo(
    () =>
      filterAttestationResults(students, (student) => student.fullName, {
        search: deferredSearch,
        onlyNotAttested,
        onlyRepeated,
        showRepeated,
      }),
    [students, deferredSearch, onlyNotAttested, onlyRepeated, showRepeated],
  );

  return (
    <div className="overflow-hidden rounded-lg border border-neutral-divider bg-white">
      <Table className="min-w-[900px]">
        <TableHeader>
          <TableRow className="hover:bg-white [&>th]:bg-neutral-100 [&>th]:text-xs [&>th]:uppercase">
            <TableHead>{t('results.student')}</TableHead>
            <Show when={showRepeated}>
              <TableHead>{t('results.not-attested-twice')}</TableHead>
            </Show>
            {ATTESTATION_COLUMNS.map((column) => (
              <TableHead key={column.label}>{t(`results.${column.label}`)}</TableHead>
            ))}
            <TableHead>
              <span className="sr-only">{t('results.disciplines')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <Show when={!isFetching} fallback={<LoadingRow colSpan={colSpan} />}>
            <Show when={filteredStudents.length > 0} fallback={<EmptyRow colSpan={colSpan} />}>
              {filteredStudents.map((student) => (
                <AttestationStudentRow
                  key={student.studentId}
                  student={student}
                  showRepeated={showRepeated}
                  expanded={isStudentExpanded(student.studentId)}
                  onToggle={() => onStudentToggle(student.studentId)}
                />
              ))}
            </Show>
          </Show>
        </TableBody>
      </Table>
    </div>
  );
};
