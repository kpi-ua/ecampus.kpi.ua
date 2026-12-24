'use server';

import { redirect } from 'next/navigation';

import { endCurrentSession, getSession, getSessionUserToken } from '@/lib/session/session';

const FileUpload = (basePath: string) => {
  return async (url: string | URL, formData: FormData) => {
    const session = await getSession();

    if (!session) {
      redirect('/');
    }

    const input = new URL(url, basePath).href;

    const response = await fetch(input, {
      method: 'POST',
      cache: 'no-cache',
      body: formData,
      headers: {
        Authorization: `Bearer ${await getSessionUserToken(session)}`,
      },
    });

    if (response.status === 401) {
      await endCurrentSession();
      redirect('/');
    }

    if (!response.ok) {
      throw new Error('Error uploading file.');
    }
  };
};

export const fileUpload = FileUpload(process.env.CAMPUS_API_BASE_PATH!);
