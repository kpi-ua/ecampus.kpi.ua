import { Contact } from './colleague-contact';
import { Subdivision } from './subdivision';

interface UserInfo {
  id: number;
  fullName: string;
  photo?: string;
  credo?: string;
  profile?: string;
}

export interface Curator {
  userInfo: UserInfo;
  subdivisions: Subdivision[];
  contacts: Contact[];
}
