'use client';

import { useTranslations } from 'next-intl';
import { useQueryState } from 'nuqs';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { unassignedSearchParam } from '../../../search-params';

export const UnassignedFilter = () => {
  const t = useTranslations('private.dean');
  const [unassigned, setUnassigned] = useQueryState(
    'unassigned',
    unassignedSearchParam.withOptions({ shallow: false }),
  );

  const handleUnassignedChange = (checked: boolean) => {
    void setUnassigned(checked);
  };

  return (
    <Label className="flex items-center gap-3 text-neutral-700">
      {t('unassignedOnly')}
      <Switch checked={unassigned} onCheckedChange={handleUnassignedChange} />
    </Label>
  );
};
