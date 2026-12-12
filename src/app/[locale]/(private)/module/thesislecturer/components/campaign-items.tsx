'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { setThesisItems } from '@/actions/thesis.actions';
import { Description } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisCampaignItem, ThesisItemSettings } from '@/types/models/thesis';

interface Props {
  campaignId: number;
  items: ThesisCampaignItem[];
  /** The coordinator of an active campaign. */
  canManage: boolean;
}

const settingsOf = (item: ThesisCampaignItem): ThesisItemSettings => ({
  key: item.key,
  deadline: item.deadline ? formatDate(item.deadline) : null,
  required: item.required,
});

/** The tab «Кампанія»: the items' deadlines and the flag «required for admission». The list itself is fixed. */
export const CampaignItems = ({ campaignId, items, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.items');
  const tCard = useTranslations('private.thesislecturer.card');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const locale = useLocale();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [settings, setSettings] = useState<ThesisItemSettings[]>(() => items.map(settingsOf));
  const [saving, setSaving] = useState(false);

  const original = new Map(items.map((item) => [item.key, settingsOf(item)]));
  const changed = settings.filter((setting) => {
    const before = original.get(setting.key);
    return before?.deadline !== setting.deadline || before?.required !== setting.required;
  });

  const update = (key: string, patch: Partial<ThesisItemSettings>) =>
    setSettings((current) => current.map((setting) => (setting.key === key ? { ...setting, ...patch } : setting)));

  const save = async () => {
    setSaving(true);
    try {
      const result = await setThesisItems(campaignId, changed);
      if (result.ok) {
        toast({ title: t('saved') });
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Description className="my-0">{t('hint')}</Description>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('item')}</TableHead>
            <TableHead>{t('section')}</TableHead>
            <TableHead>{t('marked-by')}</TableHead>
            <TableHead>{t('deadline')}</TableHead>
            <TableHead>{t('required')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const setting = settings.find((candidate) => candidate.key === item.key)!;
            return (
              <TableRow key={item.key}>
                <TableCell>{locale === 'en' ? item.nameEn : item.name}</TableCell>
                <TableCell>{tCard(`section.${item.section}`)}</TableCell>
                <TableCell>{tCard(`marked-by.${item.markedBy}`)}</TableCell>
                <TableCell>
                  {canManage ? (
                    <Input
                      type="date"
                      className="w-44"
                      value={setting.deadline ?? ''}
                      onChange={(e) => update(item.key, { deadline: e.target.value || null })}
                      aria-label={t('deadline')}
                    />
                  ) : (
                    formatDate(setting.deadline) || '—'
                  )}
                </TableCell>
                <TableCell>
                  <Checkbox
                    checked={setting.required}
                    disabled={!canManage}
                    onCheckedChange={(checked) => update(item.key, { required: checked === true })}
                    aria-label={t('required')}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <Show when={canManage}>
        <div>
          <Button size="small" loading={saving} disabled={changed.length === 0} onClick={save}>
            {t('save', { count: changed.length })}
          </Button>
        </div>
      </Show>
    </div>
  );
};
