'use client';

import { sift } from 'radash';
import { useMemo } from 'react';

import { ACADEMIC_IDENTIFIER_TYPES } from '@/lib/constants/common';
import { Contact } from '@/types/models/colleague-contact';
import { ContactTypeItem } from '@/types/models/contact';

export const useSplitContacts = (contacts: Contact[], contactTypes: ContactTypeItem[]) => {
  return useMemo(() => {
    // Process all contacts without grouping
    const processedContacts = sift(
      contacts.map((contact) => {
        const contactType = contactTypes.find((type) => type.type === contact.type);
        if (!contactType) {
          return null;
        }

        // Skip empty values
        if (!contact.value || contact.value.trim() === '') {
          return null;
        }

        return {
          type: contact.type,
          typeName: contactType.name,
          value: contact.value,
        };
      }),
    );

    // Add academic identifiers with undefined value if they don't exist
    const existingAcademicTypes = new Set(processedContacts.map((c) => c.type));
    const missingAcademicContacts = sift(
      ACADEMIC_IDENTIFIER_TYPES.filter((type) => !existingAcademicTypes.has(type)).map((academicType) => {
        const contactType = contactTypes.find((type) => type.type === academicType);
        if (!contactType) {
          return null;
        }
        return {
          type: academicType,
          typeName: contactType.name,
        };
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
  }, [contacts, contactTypes]);
};
