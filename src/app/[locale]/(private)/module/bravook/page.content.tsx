'use client';

import { useRouter } from '@/i18n/routing';
import type { BravoVkCheck } from '@/types/models/bravo-vk';

import { BravoDirectory } from './components/bravo-directory';
import { BravoDictionary, BravoChecks, BravoPersonnel, BravoReviewPanel } from './components/bravo-panels';
import { BravoVkSearch } from './components/bravo-vk-search';
import { BRAVO_VK_PATH, sectionPaths, type BravoVkDictionaryKey } from './constants';

type Props =
  | { kind: 'dictionary'; dictionary: BravoVkDictionaryKey; divisionId?: number }
  | { kind: 'check'; check: BravoVkCheck }
  | { kind: 'search' }
  | { kind: 'divisions' }
  | { kind: 'alphabet'; letter?: string; divisionId?: number }
  | { kind: 'employee'; id: number };

export const BravoVkContent = (props: Props) => {
  const router = useRouter();
  const openEmployee = (id: number) => router.push(`${sectionPaths.personnel}/${id}`);
  const openDivision = (id: number) => router.push(`${BRAVO_VK_PATH}/dictionaries/divisions/${id}`);
  const openStaff = (id: number) => router.push(`${BRAVO_VK_PATH}/personnel/divisions/${id}`);
  switch (props.kind) {
    case 'dictionary':
      return (
        <BravoDictionary
          dictionary={props.dictionary}
          divisionId={props.divisionId}
          onDivision={props.divisionId ? openStaff : openDivision}
        />
      );
    case 'check':
      return <BravoChecks check={props.check} onEmployee={openEmployee} />;
    case 'search':
      return <BravoVkSearch onEmployee={openEmployee} />;
    case 'divisions':
      return <BravoDirectory onDivision={openStaff} />;
    case 'alphabet':
      return <BravoPersonnel divisionId={props.divisionId} letter={props.letter} onEmployee={openEmployee} />;
    case 'employee':
      return <BravoReviewPanel id={props.id} onDivision={openDivision} />;
  }
};
