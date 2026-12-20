import { useTranslations } from 'next-intl';

import { EMPTY_VALUE } from '@/lib/constants/common';
import { Contact } from '@/types/models/colleague-contact';

interface Props {
  contacts: Contact[];
}

export const StudentContacts = ({ contacts }: Props) => {
  const t = useTranslations('global.enums.contact-type');

  if (!contacts.length) {
    return EMPTY_VALUE;
  }

  return (
    <div className="flex flex-col gap-1">
      {contacts.map(({ type, value }, index) => (
        <div key={index}>
          {t(type)}: {value}
        </div>
      ))}
    </div>
  );
};
