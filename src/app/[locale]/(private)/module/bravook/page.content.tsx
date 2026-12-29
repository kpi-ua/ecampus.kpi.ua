'use client';

import type { BravoVkCheck } from '@/types/models/bravo-vk';

import { BravoDirectory } from './components/bravo-directory';
import { BravoDictionary, BravoChecks, BravoPersonnel, BravoReviewPanel } from './components/bravo-panels';
import { BravoVkSearch } from './components/bravo-vk-search';
import type { BravoVkDictionaryKey } from './constants';

type Props =
  | { kind: 'dictionary'; dictionary: BravoVkDictionaryKey; divisionId?: number }
  | { kind: 'check'; check: BravoVkCheck }
  | { kind: 'search' }
  | { kind: 'divisions'; facultyId?: number }
  | { kind: 'alphabet'; letter?: string; divisionId?: number }
  | { kind: 'employee'; id: number };

export const BravoVkContent = (props: Props) => {
  switch (props.kind) {
    case 'dictionary':
      return <BravoDictionary dictionary={props.dictionary} divisionId={props.divisionId} />;
    case 'check':
      return <BravoChecks check={props.check} />;
    case 'search':
      return <BravoVkSearch />;
    case 'divisions':
      return <BravoDirectory facultyId={props.facultyId} />;
    case 'alphabet':
      return <BravoPersonnel divisionId={props.divisionId} letter={props.letter} />;
    case 'employee':
      return <BravoReviewPanel id={props.id} />;
  }
};
