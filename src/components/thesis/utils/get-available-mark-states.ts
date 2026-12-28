import { ThesisCardItem, ThesisMarkState } from '@/types/models/thesis';

import { getMarkState } from './marks';

/**
 * The states the viewer may give the item: their own item is done, returned or taken back; the coordinator puts
 * «not needed» on any item, but takes back only that from an item of the supervisor.
 */
export const getAvailableMarkStates = ({ mark, canMark }: ThesisCardItem, canManage: boolean): ThesisMarkState[] => {
  const current = getMarkState(mark);
  const states: ThesisMarkState[] = [];
  if (canMark) {
    states.push('Done', 'Returned');
  }
  if (canMark || (canManage && current === 'NotNeeded')) {
    states.push('NotDone');
  }
  if (canManage) {
    states.push('NotNeeded');
  }
  return states.filter((state) => state !== current);
};
