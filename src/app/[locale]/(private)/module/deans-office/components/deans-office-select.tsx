'use client';

import { useQueryStates } from 'nuqs';
import { useContext } from 'react';

import { FilterSelect } from '@/components/ui/filter-select';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { PendingNavigation } from '../disciplines/components/pending-navigation';
import { deansOfficeSearchParams } from '../search-params';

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
  const navigate = useContext(PendingNavigation);
  const [query, setQuery] = useQueryStates(deansOfficeSearchParams, { shallow: false, history: 'push' });
  const selected = options.find((option) => option.id === query[name]);

  const handleValueChange = (next: number | null) => {
    navigate(() => {
      void setQuery({
        ...(name === 'departmentId' && { programId: null, groupId: null }),
        ...(name === 'course' && { groupId: null }),
        [name]: next,
      });
    });
  };

  return (
    <FilterSelect
      className={inline ? 'min-w-0' : 'grid gap-2'}
      label={label}
      disabled={!options.length}
      value={selected?.id ?? value ?? null}
      options={options.map(({ id, name }) => ({ value: id, label: name }))}
      onChange={handleValueChange}
    />
  );
}
