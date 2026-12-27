import { type EntityIdName } from '@/types/models/entity-id-name';
import {
  type ExaminationAttendanceStatus,
  type SessionSheet,
  type SessionSheetDetails,
} from '@/types/models/session-administration';

export interface LecturerSessionSheet extends Pick<
  SessionSheet,
  'id' | 'retake' | 'number' | 'group' | 'assessmentType' | 'course' | 'status'
> {
  discipline: EntityIdName;
  assessment: EntityIdName;
  opensAt: string;
  examAt: string;
  closesAt: string;
}

export type LecturerSessionStudent = SessionSheetDetails['students'][number];

export interface LecturerSessionSheetDetails {
  sheet: LecturerSessionSheet;
  students: LecturerSessionStudent[];
}

export interface LecturerSessionMark {
  mark: number | null;
  attendance: ExaminationAttendanceStatus;
}
