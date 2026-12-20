import { ContactType } from '@/types/enums/contact-type';

export interface Contact {
  id: number;
  type: ContactType;
  value: string;
}
