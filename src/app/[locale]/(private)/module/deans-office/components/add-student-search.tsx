'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { searchDeansOfficeStudents, setDeansOfficeStudentGroup } from '@/actions/deans-office.actions';
import { AsyncCombobox } from '@/components/ui/async-combobox';
import { Button } from '@/components/ui/button';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { type DeansOfficeStudentSearchResult } from '@/types/models/deans-office';
import { type EntityIdName } from '@/types/models/entity-id-name';

export function AddStudentSearch({ group }: { group: EntityIdName }) {
  const t = useTranslations('private.deans-office');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [selected, setSelected] = useState<DeansOfficeStudentSearchResult | null>(null);

  const fetchStudents = async (term: string) => {
    try {
      const students = await searchDeansOfficeStudents(group.id, term.slice(0, 100));
      return students.map((student) => ({ value: student.id, label: student.name, student }));
    } catch {
      errorToast();
      return [];
    }
  };
  const handleStudentChange = (_: string | number | null, option: { student: DeansOfficeStudentSearchResult } | null) =>
    setSelected(option?.student ?? null);

  const assignment = useMutation({
    mutationFn: (student: DeansOfficeStudentSearchResult) =>
      setDeansOfficeStudentGroup(student.id, group.id, student.groupId),
    onSuccess: (_, student) => {
      toast({ title: t('studentAdded', { student: student.name.split(' — ', 1)[0], group: group.name }) });
      setSelected(null);
    },
    onError: () => errorToast(),
  });
  const handleAddStudent = () => {
    if (selected) {
      assignment.mutate(selected);
    }
  };
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
      <div className="w-full sm:max-w-sm">
        <AsyncCombobox
          value={selected?.id ?? null}
          onChange={handleStudentChange}
          fetchOptions={fetchStudents}
          minQueryLength={2}
          disabled={assignment.isPending}
          placeholder={t('searchStudent')}
          searchPlaceholder={t('searchStudent')}
        />
      </div>
      <Button type="button" loading={assignment.isPending} disabled={!selected} onClick={handleAddStudent}>
        {t('addStudent')}
      </Button>
    </div>
  );
}
