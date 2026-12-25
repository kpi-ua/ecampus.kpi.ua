'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { searchDeansOfficeStudents } from '@/actions/deans-office.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/components/ui/multi-select';
import { type DeansOfficeStudentSearchResult } from '@/types/models/deans-office';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { INTL_NAMESPACE } from '../constants';
import { OfficeError } from './office-error';

interface Props {
  isActive: boolean;
  groupId: number;
  groupsById: Map<number, EntityIdName>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelect: (student: DeansOfficeStudentSearchResult) => void;
}

export const AddStudentSearch = ({ isActive, groupId, groupsById, searchQuery, onSearchChange, onSelect }: Props) => {
  const t = useTranslations(INTL_NAMESPACE);
  const trimmedQuery = searchQuery.trim();
  const debouncedQuery = useDebounce(trimmedQuery, 300);
  const isSearchQueryReady = debouncedQuery === trimmedQuery && debouncedQuery.length >= 2;

  const studentSearch = useQuery({
    queryKey: ['deans-office', 'students', groupId, debouncedQuery],
    queryFn: () => searchDeansOfficeStudents(groupId, debouncedQuery),
    enabled: isActive && isSearchQueryReady,
    gcTime: 0,
    retry: false,
  });

  if (!isActive) {
    return null;
  }

  const students = isSearchQueryReady ? studentSearch.data : undefined;

  const renderResults = () => {
    if (students?.length) {
      return (
        <div className="divide-y rounded-lg border">
          {students.map((student) => {
            const [name, groupName] = student.name.split(' — ');

            return (
              <div key={student.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                <div>
                  {name}
                  <div className="text-muted-foreground">
                    {student.groupId
                      ? (groupName ?? groupsById.get(student.groupId)?.name ?? t('unknownGroup'))
                      : t('noGroup')}
                  </div>
                </div>

                <Button size="small" variant="secondary" onClick={() => onSelect(student)}>
                  {t('choose')}
                </Button>
              </div>
            );
          })}
        </div>
      );
    }

    if (isSearchQueryReady && studentSearch.isError) {
      return <OfficeError message={t('searchError')} />;
    }

    let status: 'minLetters' | 'searching' | 'noResults' = 'noResults';
    if (trimmedQuery.length < 2) {
      status = 'minLetters';
    } else if (!isSearchQueryReady || studentSearch.isFetching) {
      status = 'searching';
    }

    return (
      <div role="status" className="grid h-full place-items-center text-center text-sm text-muted-foreground">
        {t(status)}
      </div>
    );
  };

  return (
    <>
      <Input
        size="small"
        maxLength={100}
        value={searchQuery}
        placeholder={t('searchStudent')}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <div className="h-[min(300px,35dvh)] min-w-0 overflow-y-auto">{renderResults()}</div>
    </>
  );
};
