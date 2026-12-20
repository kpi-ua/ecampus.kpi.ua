'use server';

import { campusFetch } from '@/lib/client';
import { ColleagueContact } from '@/types/models/colleague-contact';
import { ContactTypeItem } from '@/types/models/contact';

export async function getColleagueContacts() {
  try {
    const response = await campusFetch<ColleagueContact[]>('contacts');

    if (!response.ok) {
      console.error('Failed to fetch colleague contacts:', response.status, response.statusText);
      return [];
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching colleague contacts:', error);
    return [];
  }
}

export async function getColleagueContactTypes() {
  try {
    const response = await campusFetch<ContactTypeItem[]>('contacts/types');

    if (!response.ok) {
      console.error('Failed to fetch contact types:', response.status, response.statusText);
      return [];
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching contact types:', error);
    return [];
  }
}
