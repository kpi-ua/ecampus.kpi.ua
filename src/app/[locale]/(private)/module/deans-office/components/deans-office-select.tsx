'use client';

import { useQueryStates } from 'nuqs';
import { useMemo } from 'react';

import { FilterSelect } from '@/components/ui/filter-select';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { deansOfficeSearchParams } from '../search-params';
import { getSelectOptions } from '../utils/get-select-options';

type Filter = Exclude<keyof typeof deansOfficeSearchParams, 'facultyId'>;

export function DeansOfficeSelect({
  name,
  value,
  label,
  options,
  inline = false,
}: {
  inline?: boolean;
  name: Filter;
  value?: number | null;
  label: string;
  options: EntityIdName[];
}) {
  const [query, setQuery] = useQueryStates(deansOfficeSearchParams, { shallow: false, history: 'push' });
  const selectOptions = useMemo(() => getSelectOptions(options), [options]);
  const selected = options.find((option) => option.id === query[name]);

  const handleValueChange = (next: number | null) => {
    void setQuery({
      ...(name === 'departmentId' && { programId: null, groupId: null }),
      ...(name === 'course' && { groupId: null }),
      [name]: next,
    });
  };

  return (
    <FilterSelect
      className={inline ? 'min-w-0' : 'grid gap-2'}
      label={label}
      disabled={!options.length}
      value={selected?.id ?? value ?? null}
      options={selectOptions}
      onChange={handleValueChange}
    />
  );
}
