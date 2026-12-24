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

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<DeansOfficeStudentSearchResult | null>(null);
  const [targetId, setTargetId] = useState(group.id);

  const groupsById = useMemo(() => new Map(groups.map((item) => [item.id, item])), [groups]);
  const destinations = useMemo(() => getSelectOptions(groups, selected?.groupId), [groups, selected?.groupId]);
  const target = targetId === selected?.groupId ? group : (groupsById.get(targetId) ?? group);

  const [studentName, currentGroup] = selected?.name.split(' — ') ?? [];
  const previous = selected?.groupId
    ? (currentGroup ?? groupsById.get(selected.groupId)?.name ?? t('unknownGroup'))
    : t('noGroup');

  const trimmedQuery = query.trim();
  const term = useDebounce(trimmedQuery, 300);
  const ready = term === trimmedQuery && term.length >= 2;

  const search = useQuery({
    queryKey: ['deans-office', 'students', group.id, term],
    queryFn: () => searchDeansOfficeStudents(group.id, term),
    enabled: open && !selected && ready,
    gcTime: 0,
    retry: false,
  });

  const results = ready ? search.data : undefined;

  const handleClose = () => {
    setTargetId(group.id);
    setOpen(false);
    setQuery('');
    setSelected(null);
  };

  const assignment = useMutation({
    mutationFn: (student: DeansOfficeStudentSearchResult) =>
      setDeansOfficeStudentGroup(student.id, target.id, student.groupId),
    onSuccess: (_, student) => {
      toast({ title: t('studentAdded', { student: student.name.split(' — ')[0], group: target.name }) });
      handleClose();
    },
  });

  const handleOpenChange = (next: boolean) => {
    if (assignment.isPending) {
      return;
    }

    assignment.reset();

    if (next) {
      setOpen(true);
    } else {
      handleClose();
    }
  };

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    assignment.reset();
  };

  const handleSelect = (student: DeansOfficeStudentSearchResult | null) => {
    setSelected(student);
    setTargetId(group.id);
    assignment.reset();
  };

  const handleClear = () => handleSelect(null);

  const handleTargetChange = (id: number | null) => {
    setTargetId(id ?? group.id);
    assignment.reset();
  };

  const handleAdd = () => {
    if (selected && selected.groupId !== target.id) {
      assignment.mutate(selected);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="small">{t('addStudent')}</Button>
      </DialogTrigger>

      <DialogContent overlayClassName="bg-black/8" className="max-h-[90dvh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{t('addTitle', { group: target.name })}</DialogTitle>
          <DialogDescription className="text-neutral-700">
            {selected
              ? t(selected.groupId ? 'moveHint' : 'assignHint', {
                  student: studentName,
                  group: previous,
                  target: target.name,
                })
              : t('searchHint')}
          </DialogDescription>
        </DialogHeader>

        {selected ? (
          <>
            <div className="flex items-center justify-between gap-3 rounded-lg border px-4 py-2 text-sm">
              <div>
                {studentName}
                <div className="text-muted-foreground">{previous}</div>
              </div>

              <Button size="small" variant="tertiary" disabled={assignment.isPending} onClick={handleClear}>
                {t('clearStudent')}
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm">
                {t('from')}
                <Input size="small" value={previous} readOnly />
              </label>

              <FilterSelect
                className="grid gap-2"
                label={t('to')}
                value={target.id}
                options={destinations}
                disabled={assignment.isPending}
                onChange={handleTargetChange}
              />
            </div>
          </>
        ) : (
          <>
            <Input
              size="small"
              maxLength={100}
              value={query}
              disabled={assignment.isPending}
              placeholder={t('searchStudent')}
              onChange={handleQueryChange}
            />

            <div className="h-[min(300px,35dvh)] min-w-0 overflow-y-auto">
              {results?.length ? (
                <div className="divide-y rounded-lg border">
                  {results.map((student) => {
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
                          disabled={assignment.isPending}
                          onClick={() => handleSelect(student)}
                        >
                          {t('choose')}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : ready && search.isError ? (
                <OfficeError message={t('searchError')} />
              ) : (
                <div role="status" className="grid h-full place-items-center text-center text-sm text-muted-foreground">
                  {trimmedQuery.length < 2
                    ? t('minLetters')
                    : !ready || search.isFetching
                      ? t('searching')
                      : t('noResults')}
                </div>
              )}
            </div>
          </>
        )}

        {assignment.isError && <OfficeError message={t(selected?.groupId ? 'transferError' : 'groupError')} />}

        <DialogFooter className="mt-4 gap-3">
          <Button variant="secondary" disabled={assignment.isPending} onClick={handleClose}>
            {t('cancel')}
          </Button>
          <Button
            loading={assignment.isPending}
            disabled={!selected || selected.groupId === target.id}
            onClick={handleAdd}
          >
            {t('addTo', { group: target.name })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
