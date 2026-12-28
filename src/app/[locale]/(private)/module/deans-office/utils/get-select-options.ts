import { type EntityIdName } from '@/types/models/entity-id-name';

export const getSelectOptions = (items: EntityIdName[], excludedId?: number | null) => {
  const availableItems = excludedId == null ? items : items.filter(({ id }) => id !== excludedId);
  return availableItems.map(({ id, name }) => ({ value: id, label: name }));
};
