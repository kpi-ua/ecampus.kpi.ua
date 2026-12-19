import { ThesisMark, ThesisStudentMark } from '@/types/models/thesis';

/** The campaign's marks by student and item. */
export type MarkIndex = Map<string, ThesisMark>;

const markKey = (studentId: number, itemKey: string) => `${studentId}:${itemKey}`;

export const indexMarks = (marks: ThesisStudentMark[]): MarkIndex =>
  new Map(marks.map(({ studentId, mark }) => [markKey(studentId, mark.itemKey), mark]));

/** null: the item was never marked. */
export const findMark = (index: MarkIndex, studentId: number, itemKey: string) =>
  index.get(markKey(studentId, itemKey)) ?? null;
