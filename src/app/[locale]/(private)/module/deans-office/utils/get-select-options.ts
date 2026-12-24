import { type EntityIdName } from '@/types/models/entity-id-name';

export const getSelectOptions = (items: EntityIdName[], excludedId?: number | null) => {
  const options = excludedId == null ? items : items.filter(({ id }) => id !== excludedId);
  return options.map(({ id, name }) => ({ value: id, label: name }));
};
