import { ThesisCardItem, ThesisMark, ThesisMarkState, ThesisStudentMark } from '@/types/models/thesis';

/** The campaign's marks by student and item. */
export type MarkIndex = Map<string, ThesisMark>;

const getMarkKey = (studentId: number, itemKey: string) => `${studentId}:${itemKey}`;

export const indexMarks = (marks: ThesisStudentMark[]): MarkIndex =>
  new Map(marks.map(({ studentId, mark }) => [getMarkKey(studentId, mark.itemKey), mark]));

/** null: the item was never marked. */
export const findMark = (index: MarkIndex, studentId: number, itemKey: string) =>
  index.get(getMarkKey(studentId, itemKey)) ?? null;

/** An item that was never marked is not done. */
export const getMarkState = (mark: ThesisMark | null): ThesisMarkState => mark?.state ?? 'NotDone';

export const isItemClosed = ({ mark }: ThesisCardItem) => ['Done', 'NotNeeded'].includes(getMarkState(mark));
