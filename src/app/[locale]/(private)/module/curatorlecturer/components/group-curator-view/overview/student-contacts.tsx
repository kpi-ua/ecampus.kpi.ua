import { EMPTY_VALUE } from '@/lib/constants/common';
import { Contact } from '@/types/models/colleague-contact';
import { ContactTypeItem } from '@/types/models/contact';

interface Props {
  contacts: Contact[];
  contactTypes: ContactTypeItem[];
}

export const StudentContacts = ({ contacts, contactTypes }: Props) => {
  if (!contacts.length) {
    return EMPTY_VALUE;
  }

  return (
    <div className="flex flex-col gap-1">
      {contacts.map(({ type, value }, index) => (
        <div key={index}>
          {contactTypes.find((contactType) => contactType.type === type)?.name ?? type}: {value}
        </div>
      ))}
    </div>
  );
};
