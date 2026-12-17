'use client';

import { useQueryStates } from 'nuqs';

import { FilterSelect } from '@/components/ui/filter-select';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { deansOfficeSearchParams } from '../search-params';

type Filter = Exclude<keyof typeof deansOfficeSearchParams, 'facultyId'>;

export function DeansOfficeSelect({
  name,
  value,
  label,
  options,
}: {
  name: Filter;
  value?: number | null;
  label: string;
  options: EntityIdName[];
}) {
  const [query, setQuery] = useQueryStates(deansOfficeSearchParams, { shallow: false, history: 'push' });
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
      className="grid gap-2"
      label={label}
      disabled={!options.length}
      value={selected?.id ?? value ?? null}
      options={options.map(({ id, name }) => ({ value: id, label: name }))}
      onChange={handleValueChange}
    />
  );
}
