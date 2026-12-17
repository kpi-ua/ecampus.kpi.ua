'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { setDeansOfficeStudentGroup } from '@/actions/deans-office.actions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { type EntityIdName } from '@/types/models/entity-id-name';

export function RemoveStudentButton({ student, group }: { student: EntityIdName; group: EntityIdName }) {
  const t = useTranslations('private.deans-office');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const removal = useMutation({
    mutationFn: () => setDeansOfficeStudentGroup(student.id, null, group.id),
    onSuccess: () => {
      toast({ title: t('studentRemoved', { student: student.name, group: group.name }) });
    },
    onError: () => errorToast(),
  });
  const handleRemove = () => removal.mutate();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="secondary" loading={removal.isPending}>
          {t('remove')}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent closable={false} aria-describedby={undefined}>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('confirmRemove', { student: student.name })}</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={handleRemove}>{t('remove')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
