'use server';

import { notFound } from 'next/navigation';

import { campusFetch } from '@/lib/client';
import {
  bravoVkDictionaries,
  BravoVkCheck,
  type BravoVkDictionary,
  type BravoVkDictionaryKey,
  type BravoVkEmployee,
} from '@/types/models/bravo-vk';

const readBravoVk = async <T>(path: string, init?: RequestInit) => {
  if (process.env.APP_ENV !== 'development') {
    notFound();
  }

  const response = await campusFetch<T>(path, { ...init, cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Bravo VK request failed: ${response.status}`);
  }

  return response.json();
};

export const searchBravoVkEmployees = async (name: string) => {
  const query = name.trim();
  if (query.length < 2 || query.length > 100) {
    return [];
  }

  return readBravoVk<BravoVkEmployee[]>('/bravo-vk/employees/search', {
    method: 'POST',
    body: JSON.stringify({ name: query }),
  });
};

export const getBravoVkCheck = async (check: BravoVkCheck) => {
  if (!Object.values(BravoVkCheck).includes(check)) {
    notFound();
  }

  return readBravoVk<BravoVkEmployee[]>(`/bravo-vk/employees/checks/${check}`);
};

export const getBravoVkDictionary = async (key: BravoVkDictionaryKey, divisionId?: number) => {
  if (!bravoVkDictionaries.includes(key)) {
    notFound();
  }

  const path = key === 'divisions' && divisionId ? `divisions/${divisionId}` : `dictionaries/${key}`;
  return readBravoVk<BravoVkDictionary>(`/bravo-vk/${path}`);
};
