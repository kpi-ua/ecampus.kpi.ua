export interface Item {
  id: number;
  name: string;
}

export interface Period {
  id: number;
  studyYear: Item;
  semester: number;
  number: number;
  isOpen: boolean;
  hasEnded: boolean;
  dateStart: string;
  dateEnd: string;
}

export interface Load {
  id: number;
  discipline: Item;
  group: Item;
  department: Item | null;
  responsibleLecturer: Item;
}

interface StudentResult {
  student: Item;
  result: string | null;
}

export interface Sheet {
  period: Period;
  canEdit: boolean;
  students: StudentResult[];
}
