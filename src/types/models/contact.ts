import { ContactTypeCode } from '@/types/enums/contact-type-code';

export interface Contact {
  id: number;
  type: ContactTypeCode;
  value: string;
}
