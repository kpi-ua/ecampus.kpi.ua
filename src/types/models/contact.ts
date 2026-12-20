import { ContactTypeCode } from '@/types/enums/contact-type-code';

export interface ContactType {
  id: number;
  name: string;
}

export interface ContactTypeItem extends ContactType {
  type: ContactTypeCode;
}

export interface Contact {
  id: number;
  type: ContactType;
  value: string;
}
