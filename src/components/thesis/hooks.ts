'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { FieldValues, UseFormReturn } from 'react-hook-form';

import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { LOCALE } from '@/i18n/routing';
import { ThesisActionFailure, ThesisActionResult, ThesisCampaignItem } from '@/types/models/thesis';

export const useThesisErrorMessage = () => {
  const tErrors = useTranslations('private.thesislecturer.errors');
  return useCallback(
    (failure: ThesisActionFailure) =>
      tErrors(tErrors.has(failure.code) ? failure.code : 'UNKNOWN', { count: failure.count ?? 0 }),
    [tErrors],
  );
};

interface RunActionOptions<T extends object> {
  /** Tells apart the actions of one component, so that only the pressed button spins. */
  key?: string;
  /** The toast of a success; none without it. */
  success?: string | ((result: T) => string);
}

const DEFAULT_KEY = 'default';

export const useThesisAction = () => {
  const getErrorMessage = useThesisErrorMessage();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [pendingKeys, setPendingKeys] = useState<readonly string[]>([]);

  /** Reports the result in a toast; resolves to whether the action succeeded. */
  const runAction = async <T extends object>(
    action: () => Promise<ThesisActionResult<T>>,
    { key = DEFAULT_KEY, success }: RunActionOptions<T> = {},
  ): Promise<boolean> => {
    setPendingKeys((current) => [...current, key]);
    try {
      const result = await action();
      if (result.ok) {
        const title = typeof success === 'function' ? success(result) : success;
        if (title) {
          toast({ title });
        }
        return true;
      }
      toast({ title: getErrorMessage(result), variant: 'destructive' });
      return false;
    } catch {
      errorToast();
      return false;
    } finally {
      setPendingKeys((current) => current.filter((pendingKey) => pendingKey !== key));
    }
  };

  const isPending = (key: string) => pendingKeys.includes(key);

  return { runAction, pending: pendingKeys.length > 0, isPending };
};

/** Submits a form to an action: a broken rule becomes the form's root error. */
export const useThesisFormSubmit = <T extends FieldValues>(
  form: UseFormReturn<T>,
  action: (values: T) => Promise<ThesisActionResult>,
  done: string,
  onDone?: (values: T) => void,
) => {
  const getErrorMessage = useThesisErrorMessage();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

  return form.handleSubmit(async (values) => {
    try {
      const result = await action(values);
      if (result.ok) {
        toast({ title: done });
        onDone?.(values);
      } else {
        form.setError('root', { message: getErrorMessage(result) });
      }
    } catch {
      errorToast();
    }
  });
};

export const useGetItemName = () => {
  const locale = useLocale();
  return useCallback((item: ThesisCampaignItem) => (locale === LOCALE.EN ? item.nameEn : item.name), [locale]);
};
