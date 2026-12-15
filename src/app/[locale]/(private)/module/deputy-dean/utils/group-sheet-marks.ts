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
  const assessments = new Map<string, Assessment>();
  for (const mark of marks) {
    const student = students.get(mark.student.id) ?? {
      studentId: mark.student.id,
      student: mark.student.name,
      marks: {},
    };
    if (mark.assessment) {
      const key = `${mark.employeeSheetId}:${mark.assessment.id}`;
      assessments.set(key, {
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

  return {
    students: [...students.values()],
    assessments: [...assessments.values()].sort(
      (left, right) => (left.date ?? '').localeCompare(right.date ?? '') || left.key.localeCompare(right.key),
    ),
  };
};
