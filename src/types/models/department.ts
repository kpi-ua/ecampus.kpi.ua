import { EntityIdName } from './entity-id-name';

export interface Faculty extends EntityIdName {
  abbreviation: string;
}

export interface Department extends EntityIdName {
  abbreviation: string;
  faculty: Faculty;
}
