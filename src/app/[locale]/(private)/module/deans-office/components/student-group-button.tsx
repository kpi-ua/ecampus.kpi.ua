'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { setDeansOfficeStudentGroup } from '@/actions/deans-office.actions';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FilterSelect } from '@/components/ui/filter-select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { type EntityIdName } from '@/types/models/entity-id-name';

import { INTL_NAMESPACE } from '../constants';
import { OfficeError } from './office-error';

interface Props {
  group: EntityIdName;
  student: EntityIdName;
  destinations?: { value: number; label: string }[];
}

export function StudentGroupButton({ student, group, destinations }: Props) {
  const t = useTranslations(INTL_NAMESPACE);
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [id, setId] = useState<number | null>(null);

  const destination =
    id === null ? destinations?.[0] : (destinations?.find((item) => item.value === id) ?? destinations?.[0]);

  const change = useMutation({
    mutationFn: () => {
      if (destinations && !destination) {
        throw new Error('Missing destination group');
      }
      return setDeansOfficeStudentGroup(student.id, destination?.value ?? null, group.id);
    },
    onSuccess: () => {
      setOpen(false);
      toast({
        title: t(destination ? 'studentAdded' : 'studentRemoved', {
          student: student.name,
          group: destination?.label ?? group.name,
        }),
      });
    },
  });
  const handleOpenChange = (next: boolean) => {
    if (!change.isPending) {
      setOpen(next);
      setId(null);
      change.reset();
    }
  };

  const handleCancel = () => handleOpenChange(false);
  const handleDestinationChange = (value: number | null) => {
    change.reset();
    setId(value);
  };

  const handleSubmit = () => change.mutate();
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          size="small"
          variant="secondary"
          disabled={!!destinations && !destination}
          className={destinations ? undefined : 'border-red-200 text-red-600 hover:border-red-600'}
        >
          {t(destinations ? 'change' : 'remove')}
        </Button>
      </DialogTrigger>
      <DialogContent overlayClassName="bg-black/8" className={destination ? 'sm:max-w-[700px]' : 'sm:max-w-[400px]'}>
        <DialogHeader>
          <DialogTitle>{destination ? t('changeTitle') : t('confirmRemove', { group: group.name })}</DialogTitle>
          <DialogDescription className="text-neutral-700">
            {t(destination ? 'transferInfo' : 'removeInfo', {
              student: student.name,
              group: group.name,
              target: destination?.label ?? '',
            })}
          </DialogDescription>
        </DialogHeader>
        {destination && destinations && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm">
              {t('from')}
              <Input size="small" readOnly value={group.name} />
            </label>
            <FilterSelect
              className="grid gap-2"
              label={t('to')}
              value={destination.value}
              onChange={handleDestinationChange}
              disabled={change.isPending}
              options={destinations}
            />
          </div>
        )}
        {change.isError && <OfficeError message={t(destination ? 'transferError' : 'removeError')} />}
        <DialogFooter className="mt-4 gap-3">
          <Button variant="secondary" disabled={change.isPending} onClick={handleCancel}>
            {t('cancel')}
          </Button>
          <Button
            className={destination ? undefined : 'bg-red-600 hover:bg-red-700'}
            loading={change.isPending}
            onClick={handleSubmit}
          >
            {destination ? t('transfer', { group: destination.label }) : t('remove')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
