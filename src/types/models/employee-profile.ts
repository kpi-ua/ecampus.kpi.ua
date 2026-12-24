import { AcademicDegree } from '../enums/academic-degree';
import { AcademicTitle } from '../enums/academic-title';
import { EmploymentType } from '../enums/employment-type';
import { Subdivision } from './subdivision';

export interface EmployeePosition {
  name: string;
  subdivision: Subdivision;
  employment: EmploymentType;
}

export interface EmployeeProfile {
  positions: EmployeePosition[];
  academicDegree: AcademicDegree | null;
  academicTitle: AcademicTitle | null;
}
