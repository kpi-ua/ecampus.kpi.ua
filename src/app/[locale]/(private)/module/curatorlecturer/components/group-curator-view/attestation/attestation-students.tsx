'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { getCuratorStudentAttestations } from '@/actions/curatorlecturer.actions';
import { useAttestationFilters } from '@/app/[locale]/(private)/module/curatorlecturer/components/group-curator-view/attestation/hooks/use-attestation-filters';
import {
  CURATOR_GROUP_STALE_TIME,
  curatorGroupQueryKeys,
} from '@/app/[locale]/(private)/module/curatorlecturer/components/group-curator-view/shared/query-keys';
import { CuratorFilters } from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { Heading4 } from '@/components/typography/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Show } from '@/components/utils/show';

import { AttestationStudentTable } from './attestation-student-table';
import { AttestationSummary } from './attestation-summary';

const getRowKey = (semester: number, studentId: number) => `${semester}-${studentId}`;

interface Props {
  groupId: number;
  filters: CuratorFilters;
}

export const AttestationStudents = ({ groupId, filters }: Props) => {
  const state = useAttestationFilters();
  const t = useTranslations('private.curatorlecturer.group-curator');
  const [search, setSearch] = useState('');
  const [expandedRows, setExpandedRows] = useState<string[]>([]);
  const { params, onlyNotAttested, onlyRepeated, showRepeated, enabled } = state;
  const attestationName = showRepeated
    ? t('attestation.both-attestations')
    : (filters.attestations.find((item) => item.id === params.attestationId)?.name ?? '');
  const { data, isFetching } = useQuery({
    queryKey: [
      ...curatorGroupQueryKeys.attestations(groupId, params.yearId, params.semester, params.attestationId),
      'students',
    ],
    queryFn: () => getCuratorStudentAttestations(groupId, params),
    enabled,
    staleTime: CURATOR_GROUP_STALE_TIME,
  });
  const expandableRows = useMemo(
    () =>
      data?.semesters.flatMap((term) =>
        term.students
          .filter((student) => student.disciplines.length > 0)
          .map((student) => getRowKey(term.semester, student.studentId)),
      ) ?? [],
    [data],
  );
  const isAllExpanded = expandableRows.length > 0 && expandableRows.every((row) => expandedRows.includes(row));
  const onAllToggle = () => setExpandedRows(isAllExpanded ? [] : expandableRows);
  const isStudentExpanded = (semester: number) => (studentId: number) =>
    expandedRows.includes(getRowKey(semester, studentId));
  const onStudentToggle = (semester: number) => (studentId: number) => {
    const row = getRowKey(semester, studentId);
    setExpandedRows((current) => (current.includes(row) ? current.filter((item) => item !== row) : [...current, row]));
  };

  return (
    <div className="flex flex-col gap-6">
      <Show when={!isFetching}>
        <AttestationSummary students={data?.summaryStudents ?? []} attestationName={attestationName} />
      </Show>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('filters.student-search')}
        />
        <Button variant="tertiary" size="small" onClick={onAllToggle}>
          {t(isAllExpanded ? 'results.collapse-all-disciplines' : 'results.expand-all-disciplines')}
        </Button>
      </div>
      <Show
        when={!!data}
        fallback={
          <AttestationStudentTable
            students={[]}
            search={search}
            onlyNotAttested={onlyNotAttested}
            onlyRepeated={onlyRepeated}
            showRepeated={showRepeated}
            isFetching={isFetching}
            isStudentExpanded={() => false}
            onStudentToggle={() => undefined}
          />
        }
      >
        {data?.semesters.map((term) => (
          <section key={term.semester} className="flex flex-col gap-4">
            <Heading4 className="m-0">
              {t('attestation.semester-title', {
                semester: t(term.semester === 1 ? 'attestation.first-semester' : 'attestation.second-semester'),
                attestation: attestationName,
              })}
            </Heading4>
            <AttestationStudentTable
              students={term.students}
              search={search}
              onlyNotAttested={onlyNotAttested}
              onlyRepeated={onlyRepeated}
              showRepeated={showRepeated}
              isFetching={isFetching}
              isStudentExpanded={isStudentExpanded(term.semester)}
              onStudentToggle={onStudentToggle(term.semester)}
            />
          </section>
        ))}
      </Show>
    </div>
  );
};
