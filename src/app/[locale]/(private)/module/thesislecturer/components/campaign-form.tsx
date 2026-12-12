'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { createThesisCampaign } from '@/actions/thesis.actions';
import { Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { ThesisDepartment } from '@/types/models/thesis';

import { THESIS_LEVELS } from '../constants';
import { academicYearLabel, academicYearOptions } from '../utils/academic-year';

interface Props {
  departments: ThesisDepartment[];
}

export const CampaignForm = ({ departments }: Props) => {
  const t = useTranslations('private.thesislecturer.form');
  const tLevel = useTranslations('private.thesislecturer.level');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const years = academicYearOptions();

  const formSchema = z.object({
    departmentId: z.string().min(1, { message: t('validation.department-required') }),
    studyYear: z.string().min(1),
    level: z.enum(THESIS_LEVELS),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      departmentId: departments.length === 1 ? String(departments[0].id) : '',
      studyYear: String(years[0]),
      level: 'Bachelor',
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const result = await createThesisCampaign({
        departmentId: Number(values.departmentId),
        studyYear: Number(values.studyYear),
        level: values.level,
      });
      if (result.ok) {
        toast({ title: t('created') });
      } else {
        form.setError('root', { message: tErrors(result.code) });
      }
    } catch {
      errorToast();
    }
  });

  return (
    <Card className="mb-6 rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <Heading4 className="mt-0 mb-4">{t('title')}</Heading4>
      <Form {...form}>
        <form onSubmit={handleSubmit} className="grid items-end gap-4 md:grid-cols-[2fr_1fr_1fr_auto]">
          <FormField
            control={form.control}
            name="departmentId"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel>{t('department')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger variant="small" className="w-full">
                      <SelectValue placeholder={t('department-placeholder')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department.id} value={String(department.id)}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="studyYear"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel>{t('year')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger variant="small" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={String(year)}>
                        {academicYearLabel(year)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="level"
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel>{t('level')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger variant="small" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {THESIS_LEVELS.map((level) => (
                      <SelectItem key={level} value={level}>
                        {tLevel(level)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="small" loading={form.formState.isSubmitting}>
            {t('submit')}
          </Button>
          {form.formState.errors.root && (
            <Paragraph className="my-0 text-sm text-status-danger-300 md:col-span-4">
              {form.formState.errors.root.message}
            </Paragraph>
          )}
        </form>
      </Form>
    </Card>
  );
};
