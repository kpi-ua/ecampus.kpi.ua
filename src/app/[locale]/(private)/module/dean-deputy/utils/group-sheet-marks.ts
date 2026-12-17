import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';

import { DeputyDeanSheetMark } from '../types';

interface StudentMarks {
  studentId: number;
  student: string;
  marks: Record<string, number | null>;
}

interface Assessment {
  key: string;
  description: string | null;
  date: string | null;
  sheetName: string;
  teacher: string;
}

export const groupSheetMarks = (marks: DeputyDeanSheetMark[]) => {
  const students = new Map<number, StudentMarks>();
  const assessmentMap = new Map<string, Assessment>();
  for (const mark of marks) {
    const student = students.get(mark.student.id) ?? {
      studentId: mark.student.id,
      student: mark.student.name,
      marks: {},
    };
    if (mark.assessment) {
      const key = `${mark.employeeSheetId}:${mark.assessment.id}`;
      assessmentMap.set(key, {
        key,
        description: mark.assessment.name,
        date: mark.assessmentDate,
        sheetName: mark.sheetName,
        teacher: mark.lecturer,
      });
      student.marks[key] = mark.mark;
    }
    students.set(mark.student.id, student);
  }

  const assessments = [...assessmentMap.values()].sort(
    (left, right) => (left.date ?? '').localeCompare(right.date ?? '') || left.key.localeCompare(right.key),
  );
  const rows = [...students.values()].map((student) => {
    const values = assessments.map((a) => student.marks[a.key] ?? null);
    const total = values.some((value) => value !== null)
      ? values.reduce<number>((sum, value) => sum + (value ?? 0), 0)
      : null;
    return { ...student, values, total };
  });

  const columns = assessments.map((a) => (a.date ? formatDate(a.date) : (a.description ?? EMPTY_VALUE)));
  return { rows, assessments, columns };
};
