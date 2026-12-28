import { type EntityIdName } from '@/types/models/entity-id-name';

export const dsrSheetKinds = ['exam', 'practice'] as const;
export type DsrSheetKind = (typeof dsrSheetKinds)[number];

export interface DsrSheetFacultyCount {
  faculty: EntityIdName;
  assessment: string | null;
  createdCount: number;
  blockedCount: number;
}

export interface DsrSheetSummary {
  id: number;
  faculty: EntityIdName;
  group: EntityIdName;
  course: number;
  semester: number | null;
  parentId: number | null;
  part: string | null;
  assessment: string;
  discipline: string | null;
  lecturer: string;
  createdBy: string | null;
  opensAt: string | null;
  examAt: string | null;
  closesAt: string | null;
  status: 'Editing' | 'Submitted' | 'Closed' | 'Pending';
  isDeleted: boolean;
  isSentToDean: boolean;
  markCount: number;
}

export interface DsrSheetDetails {
  sheet: DsrSheetSummary;
  students: {
    student: EntityIdName;
    status: string | null;
    mark: number | null;
    nationalScale: string | null;
    ects: string | null;
  }[];
  history: {
    date: string;
    changedBy: string | null;
    description: string | null;
  }[];
}

export interface DsrSheetSchedule {
  opensAt: string;
  examAt: string;
  closesAt: string;
  isBlocked: boolean;
  isDeleted: boolean;
  reason: string;
}
