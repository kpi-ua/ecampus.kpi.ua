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
  destinationOptions?: { value: number; label: string }[];
}

export function StudentGroupButton({ student, group, destinationOptions }: Props) {
  const t = useTranslations(INTL_NAMESPACE);
  const { toast } = useToast();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [destinationGroupId, setDestinationGroupId] = useState<number | null>(null);

  const destinationOption =
    destinationGroupId === null
      ? destinationOptions?.[0]
      : (destinationOptions?.find((item) => item.value === destinationGroupId) ?? destinationOptions?.[0]);

  const changeGroupMutation = useMutation({
    mutationFn: () => {
      if (destinationOptions && !destinationOption) {
        throw new Error('Missing destination group');
      }
      return setDeansOfficeStudentGroup(student.id, destinationOption?.value ?? null, group.id);
    },
    onSuccess: () => {
      setDialogOpen(false);
      toast({
        title: t(destinationOption ? 'studentAdded' : 'studentRemoved', {
          student: student.name,
          group: destinationOption?.label ?? group.name,
        }),
      });
    },
  });
  const handleDialogOpenChange = (shouldOpen: boolean) => {
    if (!changeGroupMutation.isPending) {
      setDialogOpen(shouldOpen);
      setDestinationGroupId(null);
      changeGroupMutation.reset();
    }
  };

  const handleCancelGroupChange = () => handleDialogOpenChange(false);
  const handleDestinationGroupChange = (groupId: number | null) => {
    changeGroupMutation.reset();
    setDestinationGroupId(groupId);
  };

  const handleConfirmGroupChange = () => changeGroupMutation.mutate();
  return (
    <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
      <DialogTrigger asChild>
        <Button
          size="small"
          variant="secondary"
          disabled={!!destinationOptions && !destinationOption}
          className={destinationOptions ? undefined : 'border-red-200 text-red-600 hover:border-red-600'}
        >
          {t(destinationOptions ? 'change' : 'remove')}
        </Button>
      </DialogTrigger>
      <DialogContent
        overlayClassName="bg-black/8"
        className={destinationOption ? 'sm:max-w-[700px]' : 'sm:max-w-[400px]'}
      >
        <DialogHeader>
          <DialogTitle>{destinationOption ? t('changeTitle') : t('confirmRemove', { group: group.name })}</DialogTitle>
          <DialogDescription className="text-neutral-700">
            {t(destinationOption ? 'transferInfo' : 'removeInfo', {
              student: student.name,
              group: group.name,
              target: destinationOption?.label ?? '',
            })}
          </DialogDescription>
        </DialogHeader>
        {destinationOption && destinationOptions && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm">
              {t('from')}
              <Input size="small" readOnly value={group.name} />
            </label>
            <FilterSelect
              className="grid gap-2"
              label={t('to')}
              value={destinationOption.value}
              onChange={handleDestinationGroupChange}
              disabled={changeGroupMutation.isPending}
              options={destinationOptions}
            />
          </div>
        )}
        {changeGroupMutation.isError && (
          <OfficeError message={t(destinationOption ? 'transferError' : 'removeError')} />
        )}
        <DialogFooter className="mt-4 gap-3">
          <Button variant="secondary" disabled={changeGroupMutation.isPending} onClick={handleCancelGroupChange}>
            {t('cancel')}
          </Button>
          <Button
            className={destinationOption ? undefined : 'bg-red-600 hover:bg-red-700'}
            loading={changeGroupMutation.isPending}
            onClick={handleConfirmGroupChange}
          >
            {destinationOption ? t('transfer', { group: destinationOption.label }) : t('remove')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
