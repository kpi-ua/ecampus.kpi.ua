'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { FieldValues, UseFormReturn } from 'react-hook-form';

import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { ThesisActionFailure, ThesisActionResult, ThesisCampaignItem } from '@/types/models/thesis';

/** The message of a broken rule the API answered with. */
export const useThesisErrorMessage = () => {
  const tErrors = useTranslations('private.thesislecturer.errors');
  return useCallback((failure: ThesisActionFailure) => tErrors(failure.code, { count: failure.count ?? 0 }), [tErrors]);
};

interface RunOptions {
  /** Tells apart the actions of one component, so that only the pressed button spins. */
  key?: string;
  /** The toast of a success; none without it. */
  success?: string | (() => string);
  /** A title for the failure toast, which then shows the broken rule as its description. */
  failureTitle?: () => string;
}

const DEFAULT_KEY = 'default';

/** Runs an action of the module and reports its result in a toast. */
export const useThesisAction = () => {
  const errorMessage = useThesisErrorMessage();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  /** True when the action succeeded. */
  const run = async <T extends object>(
    action: () => Promise<ThesisActionResult<T>>,
    { key = DEFAULT_KEY, success, failureTitle }: RunOptions = {},
  ) => {
    setPendingKey(key);
    try {
      const result = await action();
      if (result.ok) {
        const title = typeof success === 'function' ? success() : success;
        if (title) {
          toast({ title });
        }
        return true;
      }
      toast(
        failureTitle
          ? { title: failureTitle(), description: errorMessage(result), variant: 'destructive' }
          : { title: errorMessage(result), variant: 'destructive' },
      );
      return false;
    } catch {
      errorToast();
      return false;
    } finally {
      setPendingKey(null);
    }
  };

  return { run, pending: pendingKey !== null, pendingKey };
};

/**
 * Submits a form to an action: a success shows `done` and calls `onDone`, a broken rule becomes the form's root error.
 */
export const useThesisFormSubmit = <T extends FieldValues>(
  form: UseFormReturn<T>,
  action: (values: T) => Promise<ThesisActionResult>,
  done: string,
  onDone?: () => void,
) => {
  const errorMessage = useThesisErrorMessage();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();

  return form.handleSubmit(async (values) => {
    try {
      const result = await action(values);
      if (result.ok) {
        toast({ title: done });
        onDone?.();
      } else {
        form.setError('root', { message: errorMessage(result) });
      }
    } catch {
      errorToast();
    }
  });
};

export const useItemName = () => {
  const locale = useLocale();
  return useCallback((item: ThesisCampaignItem) => (locale === 'en' ? item.nameEn : item.name), [locale]);
};
