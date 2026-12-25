'use client';

import { useTranslations } from 'next-intl';

import { useToast } from '@/hooks/use-toast';
import { LmsSyncError } from '@/types/models/lms-sync';

export const useLmsErrorToast = () => {
  const t = useTranslations('private.lms-sync.error');
  const { toast } = useToast();

  return (error: LmsSyncError) => toast({ variant: 'destructive', title: t(error) });
};
