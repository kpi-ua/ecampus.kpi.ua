'use server';

import { campusFetch } from '@/lib/client';
import { ColleagueContact } from '@/types/models/colleague-contact';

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
