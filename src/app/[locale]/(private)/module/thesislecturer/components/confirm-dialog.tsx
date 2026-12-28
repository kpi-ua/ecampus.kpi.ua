'use client';

import { useTranslations } from 'next-intl';
import { ReactNode } from 'react';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  title: ReactNode;
  description: ReactNode;
  confirm: string;
  loading: boolean;
  /** Paints the confirming button red. */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog = ({
  open,
  title,
  description,
  confirm,
  loading,
  destructive = false,
  onConfirm,
  onCancel,
}: Props) => {
  const t = useTranslations('private.thesislecturer.dialog');

  return (
    <AlertDialog open={open} onOpenChange={(value) => !value && !loading && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="justify-end gap-2 sm:space-x-0">
          <Button variant="secondary" disabled={loading} onClick={onCancel}>
            {t('cancel')}
          </Button>
          <Button
            className={destructive ? 'bg-status-danger-300 hover:bg-status-danger-300' : undefined}
            loading={loading}
            onClick={onConfirm}
          >
            {confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
