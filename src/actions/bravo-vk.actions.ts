'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import {
  BRAVO_VK_PATH,
  bravoVkDictionaries,
  type BravoVkDictionaryKey,
} from '@/app/[locale]/(private)/module/bravook/constants';
import { campusFetch } from '@/lib/client';
import {
  type BravoReview,
  type BravoChange,
  type BravoDirectoryRow,
  type BravoSubdivision,
  BravoVkCheck,
  type BravoVkDictionary,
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

  if (divisionId !== undefined) {
    validateId(divisionId);
  }
  const path = key === 'divisions' && divisionId ? `divisions/${divisionId}` : `dictionaries/${key}`;
  return dictionaryRows(await readBravoVk<BravoVkDictionary>(`/bravo-vk/${path}`));
};

const dictionaryRows = ({ columns, rows }: BravoVkDictionary) =>
  rows.map((row) => Object.fromEntries(columns.map((column, index) => [column, String(row[index] ?? '')] as const)));

export const getBravoDivisions = async () => {
  const data = await readBravoVk<BravoVkDictionary>('/bravo-vk/dictionaries/divisions');
  return { rows: dictionaryRows(data), groups: data.divisionGroups };
};

function validateId(id: number) {
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    notFound();
  }
}

export const browseBravoEmployees = async (divisionId?: number) => {
  if (divisionId !== undefined) {
    validateId(divisionId);
  }
  return readBravoVk<BravoVkEmployee[]>(
    divisionId ? `/bravo-vk/divisions/${divisionId}/employees` : '/bravo-vk/employees',
  );
};

export const getBravoReview = async (id: number) => {
  validateId(id);
  return readBravoVk<BravoReview>(`/bravo-vk/employees/${id}`);
};

export const getBravoDirectory = async (facultyId?: number) => {
  if (facultyId !== undefined) {
    validateId(facultyId);
    return readBravoVk<BravoDirectoryRow[]>(`/bravo-vk/faculties/${facultyId}/departments`);
  }
  return readBravoVk<BravoDirectoryRow[]>('/bravo-vk/faculties');
};

export const getBravoSubdivisions = async () => readBravoVk<BravoSubdivision[]>('/bravo-vk/subdivisions');

export const saveBravoChange = async (id: number, change: BravoChange) => {
  validateId(id);
  await readBravoVk(`/bravo-vk/employees/${id}`, { method: 'POST', body: JSON.stringify(change) });
  revalidatePath(BRAVO_VK_PATH, 'layout');
};

export const mapBravoDivision = async (id: number, subdivisionId: number) => {
  validateId(id);
  validateId(subdivisionId);
  await readBravoVk(`/bravo-vk/divisions/${id}/subdivisions/${subdivisionId}`, { method: 'POST' });
  revalidatePath(BRAVO_VK_PATH, 'layout');
};
