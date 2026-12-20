'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { endAllSessions } from '@/actions/auth.actions';
import { Heading5 } from '@/components/typography/headers';
import { Paragraph } from '@/components/typography/paragraph';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';

export const EndSessions = () => {
  const t = useTranslations('private.settings.sessions');
  const { errorToast } = useServerErrorToast();
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    startTransition(async () => {
      try {
        await endAllSessions();
      } catch {
        errorToast();
      }
    });
  };

  return (
    <Card className="mt-6">
      <CardContent className="flex flex-col items-start gap-4 p-10">
        <Heading5>{t('title')}</Heading5>
        <Paragraph className="m-0 text-neutral-600">{t('description')}</Paragraph>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="secondary" loading={isPending} className="ml-auto">
              {t('button.end-all')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('confirm.title')}</AlertDialogTitle>
              <AlertDialogDescription>{t('confirm.description')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('confirm.cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirm}>{t('confirm.confirm')}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};
