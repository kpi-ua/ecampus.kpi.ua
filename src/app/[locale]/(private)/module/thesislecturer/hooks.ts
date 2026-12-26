'use client';

import { diff, toggle, unique } from 'radash';
import { useState } from 'react';

/** Students ticked in a paginated table; the header checkbox covers only the `selectableIds` of the open page. */
export const useStudentSelection = (selectableIds: number[]) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const isPageSelected = selectableIds.length > 0 && selectableIds.every((id) => selectedIds.includes(id));

  const togglePage = (checked: boolean) =>
    setSelectedIds((current) => (checked ? unique([...current, ...selectableIds]) : diff(current, selectableIds)));

  const toggleStudent = (id: number) => setSelectedIds((current) => toggle(current, id));

  const clearSelection = () => setSelectedIds([]);

  return { selectedIds, isPageSelected, togglePage, toggleStudent, clearSelection };
};
