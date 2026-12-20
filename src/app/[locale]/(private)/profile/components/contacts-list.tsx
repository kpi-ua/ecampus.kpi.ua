import { useTranslations } from 'next-intl';

import { EditableField } from '@/app/[locale]/(private)/profile/components/editable-field';
import { Paragraph } from '@/components/typography';
import { ACADEMIC_IDENTIFIER_TYPES } from '@/lib/constants/common';
import { ContactTypeCode } from '@/types/enums/contact-type-code';
import { Contact } from '@/types/models/contact';

interface Props {
  corporateEmail?: string | null;
  contacts: Contact[];
  onUpdateContact: (id: number, type: ContactTypeCode, value: string) => void;
  onDeleteContact: (id: number) => void;
}

export default function ContactsList({ corporateEmail, contacts, onUpdateContact, onDeleteContact }: Props) {
  const t = useTranslations('private.profile');
  const tContactType = useTranslations('global.enums.contact-type');

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-col items-start gap-4 xl:flex-row xl:items-center">
        <Paragraph className="m-0 w-full max-w-[250px] min-w-[170px] font-semibold text-neutral-400 xl:max-w-[220px]">
          {t('contact.corporate-email')}:
        </Paragraph>
        <Paragraph className="m-0 min-w-[170px] font-medium break-all">
          {corporateEmail?.trim() || t('placeholder.not-specified')}
        </Paragraph>
      </div>
      {contacts.map((contact) => {
        const isReadonly = (ACADEMIC_IDENTIFIER_TYPES as readonly ContactTypeCode[]).includes(contact.type);
        return (
          <div className="group flex flex-col items-start gap-4 xl:flex-row xl:items-center" key={contact.id}>
            <Paragraph className="m-0 w-full max-w-[250px] min-w-[170px] font-semibold text-neutral-400 xl:max-w-[220px]">
              {tContactType(contact.type)}:
            </Paragraph>
            {isReadonly ? (
              <Paragraph className="m-0 min-w-[170px] font-medium break-all">{contact.value}</Paragraph>
            ) : (
              <EditableField
                value={contact.value}
                onSave={(newValue) => onUpdateContact(contact.id, contact.type, newValue)}
                onDelete={() => onDeleteContact(contact.id)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
