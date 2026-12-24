'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState, type ChangeEvent } from 'react';

import { searchDeansOfficeStudents, setDeansOfficeStudentGroup } from '@/actions/deans-office.actions';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FilterSelect } from '@/components/ui/filter-select';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/components/ui/multi-select';
import { useToast } from '@/hooks/use-toast';
import { type DeansOfficeStudentSearchResult } from '@/types/models/deans-office';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { INTL_NAMESPACE } from '../constants';
import { getSelectOptions } from '../utils/get-select-options';
import { OfficeError } from './office-error';

interface Props {
  group: EntityIdName;
  groups: EntityIdName[];
}

export function AddStudentSearch({ group, groups }: Props) {
  const t = useTranslations(INTL_NAMESPACE);
  const { toast } = useToast();

  const [isDialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<DeansOfficeStudentSearchResult | null>(null);
  const [destinationGroupId, setDestinationGroupId] = useState(group.id);

  const groupsById = useMemo(() => new Map(groups.map((item) => [item.id, item])), [groups]);
  const destinationOptions = useMemo(
    () => getSelectOptions(groups, selectedStudent?.groupId),
    [groups, selectedStudent?.groupId],
  );
  const destinationGroup =
    destinationGroupId === selectedStudent?.groupId ? group : (groupsById.get(destinationGroupId) ?? group);

  const [studentName, groupNameFromResult] = selectedStudent?.name.split(' — ') ?? [];
  const currentGroupName = selectedStudent?.groupId
    ? (groupNameFromResult ?? groupsById.get(selectedStudent.groupId)?.name ?? t('unknownGroup'))
    : t('noGroup');

  const trimmedQuery = searchQuery.trim();
  const debouncedQuery = useDebounce(trimmedQuery, 300);
  const isSearchQueryReady = debouncedQuery === trimmedQuery && debouncedQuery.length >= 2;

  const studentSearch = useQuery({
    queryKey: ['deans-office', 'students', group.id, debouncedQuery],
    queryFn: () => searchDeansOfficeStudents(group.id, debouncedQuery),
    enabled: isDialogOpen && !selectedStudent && isSearchQueryReady,
    gcTime: 0,
    retry: false,
  });

  const matchingStudents = isSearchQueryReady ? studentSearch.data : undefined;

  const closeAndResetDialog = () => {
    setDestinationGroupId(group.id);
    setDialogOpen(false);
    setSearchQuery('');
    setSelectedStudent(null);
  };

  const assignStudentMutation = useMutation({
    mutationFn: (student: DeansOfficeStudentSearchResult) =>
      setDeansOfficeStudentGroup(student.id, destinationGroup.id, student.groupId),
    onSuccess: (_, student) => {
      toast({ title: t('studentAdded', { student: student.name.split(' — ')[0], group: destinationGroup.name }) });
      closeAndResetDialog();
    },
  });

  const handleDialogOpenChange = (shouldOpen: boolean) => {
    if (assignStudentMutation.isPending) {
      return;
    }

    assignStudentMutation.reset();

    if (shouldOpen) {
      setDialogOpen(true);
    } else {
      closeAndResetDialog();
    }
  };

  const handleSearchQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    assignStudentMutation.reset();
  };

  const handleStudentSelect = (student: DeansOfficeStudentSearchResult | null) => {
    setSelectedStudent(student);
    setDestinationGroupId(group.id);
    assignStudentMutation.reset();
  };

  const handleClearStudent = () => handleStudentSelect(null);

  const handleDestinationGroupChange = (groupId: number | null) => {
    setDestinationGroupId(groupId ?? group.id);
    assignStudentMutation.reset();
  };

  const handleAssignStudent = () => {
    if (selectedStudent && selectedStudent.groupId !== destinationGroup.id) {
      assignStudentMutation.mutate(selectedStudent);
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
      <DialogTrigger asChild>
        <Button size="small">{t('addStudent')}</Button>
      </DialogTrigger>

      <DialogContent overlayClassName="bg-black/8" className="max-h-[90dvh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{t('addTitle', { group: destinationGroup.name })}</DialogTitle>
          <DialogDescription className="text-neutral-700">
            {selectedStudent
              ? t(selectedStudent.groupId ? 'moveHint' : 'assignHint', {
                  student: studentName,
                  group: currentGroupName,
                  target: destinationGroup.name,
                })
              : t('searchHint')}
          </DialogDescription>
        </DialogHeader>

        {selectedStudent ? (
          <>
            <div className="flex items-center justify-between gap-3 rounded-lg border px-4 py-2 text-sm">
              <div>
                {studentName}
                <div className="text-muted-foreground">{currentGroupName}</div>
              </div>

              <Button
                size="small"
                variant="tertiary"
                disabled={assignStudentMutation.isPending}
                onClick={handleClearStudent}
              >
                {t('clearStudent')}
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm">
                {t('from')}
                <Input size="small" value={currentGroupName} readOnly />
              </label>

              <FilterSelect
                className="grid gap-2"
                label={t('to')}
                value={destinationGroup.id}
                options={destinationOptions}
                disabled={assignStudentMutation.isPending}
                onChange={handleDestinationGroupChange}
              />
            </div>
          </>
        ) : (
          <>
            <Input
              size="small"
              maxLength={100}
              value={searchQuery}
              disabled={assignStudentMutation.isPending}
              placeholder={t('searchStudent')}
              onChange={handleSearchQueryChange}
            />

            <div className="h-[min(300px,35dvh)] min-w-0 overflow-y-auto">
              {matchingStudents?.length ? (
                <div className="divide-y rounded-lg border">
                  {matchingStudents.map((student) => {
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

                        <Button
                          size="small"
                          variant="secondary"
                          disabled={assignStudentMutation.isPending}
                          onClick={() => handleStudentSelect(student)}
                        >
                          {t('choose')}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : isSearchQueryReady && studentSearch.isError ? (
                <OfficeError message={t('searchError')} />
              ) : (
                <div role="status" className="grid h-full place-items-center text-center text-sm text-muted-foreground">
                  {trimmedQuery.length < 2
                    ? t('minLetters')
                    : !isSearchQueryReady || studentSearch.isFetching
                      ? t('searching')
                      : t('noResults')}
                </div>
              )}
            </div>
          </>
        )}

        {assignStudentMutation.isError && (
          <OfficeError message={t(selectedStudent?.groupId ? 'transferError' : 'groupError')} />
        )}

        <DialogFooter className="mt-4 gap-3">
          <Button variant="secondary" disabled={assignStudentMutation.isPending} onClick={closeAndResetDialog}>
            {t('cancel')}
          </Button>
          <Button
            loading={assignStudentMutation.isPending}
            disabled={!selectedStudent || selectedStudent.groupId === destinationGroup.id}
            onClick={handleAssignStudent}
          >
            {t('addTo', { group: destinationGroup.name })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
