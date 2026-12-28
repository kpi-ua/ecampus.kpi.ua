'use server';

import { notFound } from 'next/navigation';

import { campusFetch } from '@/lib/client';
import { BravoVkCheck, type BravoVkEmployee } from '@/types/models/bravo-vk';

const readEmployees = async (path: string, init?: RequestInit) => {
  if (process.env.APP_ENV !== 'development') {
    notFound();
  }

  const response = await campusFetch<BravoVkEmployee[]>(path, { ...init, cache: 'no-store' });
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

  return readEmployees('/bravo-vk/employees/search', { method: 'POST', body: JSON.stringify({ name: query }) });
};

export const getBravoVkCheck = async (check: BravoVkCheck) => {
  if (!Object.values(BravoVkCheck).includes(check)) {
    notFound();
  }

  return readEmployees(`/bravo-vk/employees/checks/${check}`);
};
