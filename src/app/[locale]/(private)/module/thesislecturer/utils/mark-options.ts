import { ThesisCardItem, ThesisMarkState } from '@/types/models/thesis';

/**
 * The states the viewer may give the item: their own item is done, returned or taken back; the coordinator puts
 * «not needed» on any item and takes it back.
 */
export const markOptions = (item: ThesisCardItem, canManage: boolean): ThesisMarkState[] => {
  const current = item.mark?.state ?? 'NotDone';
  const options = new Set<ThesisMarkState>();
  if (item.canMark) {
    options.add('Done');
    options.add('Returned');
    options.add('NotDone');
  }
  if (canManage) {
    options.add('NotNeeded');
    options.add('NotDone');
  }
  options.delete(current);
  return [...options];
};
