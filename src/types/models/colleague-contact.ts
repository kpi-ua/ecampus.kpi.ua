import { ContactType } from '@/types/enums/contact-type';

export interface Subdivision {
  id: number;
  name: string;
}

export interface Position {
  name: string;
  subdivision: Subdivision;
  employment: 'FullTime' | 'PartTimeInternal' | 'PartTimeExternal';
}

export interface Contact {
  type: ContactType;
  value: string;
}

export interface ColleagueContact {
  userAccountId: number;
  fullName: string;
  positions: Position[];
  intellectProfile: string | null;
  contacts: Contact[];
}
