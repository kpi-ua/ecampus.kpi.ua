import { Paragraph } from '@/components/typography';
import { ContactType } from '@/types/enums/contact-type';

import { ContactLink } from './contact-link';

interface ProcessedContact {
  type: ContactType;
  typeName: string;
  value?: string;
}

interface ContactListProps {
  contacts: ProcessedContact[];
}

export function ContactList({ contacts }: ContactListProps) {
  return (
    <div className="flex flex-col gap-2">
      {contacts.map((contact, index) => (
        <div key={`${contact.type}-${index}`} className="flex items-baseline gap-2">
          <Paragraph className="m-0 text-xs font-semibold whitespace-nowrap text-neutral-600">
            {contact.typeName}:
          </Paragraph>
          <Paragraph className="m-0 text-xs">
            {contact.value ? <ContactLink type={contact.type} value={contact.value} /> : '-'}
          </Paragraph>
        </div>
      ))}
    </div>
  );
}
