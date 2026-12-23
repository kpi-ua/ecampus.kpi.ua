'use client';

import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { setThesisItems } from '@/actions/thesis.actions';
import { useGetItemName, useThesisFormSubmit } from '@/components/thesis/hooks';
import { Description, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisCampaignItem } from '@/types/models/thesis';

interface Props {
  campaignId: number;
  items: ThesisCampaignItem[];
  /** The coordinator of an active campaign. */
  canManage: boolean;
}

/** In the order of the campaign's items. */
interface FormValues {
  settings: { deadline: string; required: boolean }[];
}

/** The items' deadlines and the flag «required for admission». The list itself is fixed. */
export const CampaignItems = ({ campaignId, items, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.items');
  const tCard = useTranslations('private.thesislecturer.card');
  const getItemName = useGetItemName();

  const form = useForm<FormValues>({
    defaultValues: {
      settings: items.map((item) => ({
        deadline: item.deadline ? formatDate(item.deadline) : '',
        required: item.required,
      })),
    },
  });
  const { dirtyFields, errors, isSubmitting } = form.formState;

  const isChanged = (index: number) => {
    const dirty = dirtyFields.settings?.[index];
    return !!dirty?.deadline || !!dirty?.required;
  };
  const changedCount = items.filter((_, index) => isChanged(index)).length;

  const handleSubmit = useThesisFormSubmit(
    form,
    ({ settings }) =>
      setThesisItems(
        campaignId,
        items.flatMap(({ key }, index) =>
          isChanged(index)
            ? [{ key, deadline: settings[index].deadline || null, required: settings[index].required }]
            : [],
        ),
      ),
    t('saved'),
    (values) => form.reset(values),
  );

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            {items.map((item, index) => (
              <TableRow key={item.key}>
                <TableCell>{getItemName(item)}</TableCell>
                <TableCell>{tCard(`section.${item.section}`)}</TableCell>
                <TableCell>{tCard(`marked-by.${item.markedBy}`)}</TableCell>
                <TableCell>
                  {canManage ? (
                    <FormField
                      control={form.control}
                      name={`settings.${index}.deadline`}
                      render={({ field }) => (
                        <Input type="date" className="w-44" aria-label={t('deadline')} {...field} />
                      )}
                    />
                  ) : (
                    formatDate(item.deadline) || EMPTY_VALUE
                  )}
                </TableCell>
                <TableCell>
                  <FormField
                    control={form.control}
                    name={`settings.${index}.required`}
                    render={({ field }) => (
                      <Checkbox
                        checked={field.value}
                        disabled={!canManage}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        aria-label={t('required')}
                      />
                    )}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {errors.root && <Paragraph className="my-0 text-sm text-status-danger-300">{errors.root.message}</Paragraph>}
        <Show when={canManage}>
          <div>
            <Button type="submit" size="small" loading={isSubmitting} disabled={changedCount === 0}>
              {t('save', { count: changedCount })}
            </Button>
          </div>
        </Show>
      </form>
    </Form>
  );
};
