'use client';

import { useTranslations } from 'next-intl';
import { sift } from 'radash';
import { useMemo } from 'react';

import { ACADEMIC_IDENTIFIER_TYPES } from '@/lib/constants/common';
import { Contact } from '@/types/models/colleague-contact';

export const useSplitContacts = (contacts: Contact[]) => {
  const t = useTranslations('global.enums.contact-type');

  return useMemo(() => {
    // Process all contacts without grouping
    const processedContacts = sift(
      contacts.map((contact) => {
        // Skip empty values
        if (!contact.value || contact.value.trim() === '') {
          return null;
        }

        return {
          type: contact.type,
          typeName: t(contact.type),
          value: contact.value,
        };
      }),
    );

    // Add academic identifiers with undefined value if they don't exist
    const existingAcademicTypes = new Set(processedContacts.map((c) => c.type));
    const missingAcademicContacts = ACADEMIC_IDENTIFIER_TYPES.filter((type) => !existingAcademicTypes.has(type)).map(
      (type) => ({
        type,
        typeName: t(type),
      }),
    );

    const allContacts = [...processedContacts, ...missingAcademicContacts];

    // Separate academic identifiers and other contacts
    const academicContacts = allContacts.filter((contact) =>
      ACADEMIC_IDENTIFIER_TYPES.includes(contact.type as (typeof ACADEMIC_IDENTIFIER_TYPES)[number]),
    );

    const otherContacts = allContacts.filter(
      (contact) => !ACADEMIC_IDENTIFIER_TYPES.includes(contact.type as (typeof ACADEMIC_IDENTIFIER_TYPES)[number]),
    );

    return { academicContacts, otherContacts };
  }, [contacts, t]);
};
