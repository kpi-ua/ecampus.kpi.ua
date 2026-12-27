'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { saveLecturerSessionMark } from '@/actions/lecturer-session.actions';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TableCell, TableRow } from '@/components/ui/table';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type LecturerSessionSheet, type LecturerSessionStudent } from '@/types/models/lecturer-session';
import { ExaminationAttendanceStatus } from '@/types/models/session-administration';

interface Props {
  sheet: LecturerSessionSheet;
  student: LecturerSessionStudent;
  position: number;
}

export const LecturerStudentRow = ({ sheet, student, position }: Props) => {
  const t = useTranslations('private.lecturer-session');
  const table = useTranslations('private.session-administration');
  const formId = useId();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const schema = z.object({
    mark: z.string().regex(/^(?:[0-9]{1,2}|100)?$/, t('markInvalid')),
    attendance: z.enum(ExaminationAttendanceStatus),
  });
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      mark: student.mark ?? '',
      attendance: student.attendance ?? ExaminationAttendanceStatus.Attended,
    },
  });
  const { isDirty, isSubmitting } = form.formState;

  const handleSave = form.handleSubmit(async (values) => {
    const { mark, attendance } = values;
    try {
      await saveLecturerSessionMark({
        sheetId: sheet.id,
        retake: sheet.retake,
        studentId: student.id,
        mark: { mark: mark === '' ? null : Number(mark), attendance },
      });
      form.reset(values);
      toast({ title: t('saved') });
    } catch {
      errorToast();
    }
  });

  return (
    <Form {...form}>
      <TableRow>
        <TableCell className="align-top">{position}</TableCell>
        <TableCell className="align-top">{student.name}</TableCell>
        <TableCell className="w-28 align-top">
          <FormField
            control={form.control}
            name="mark"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    {...field}
                    form={formId}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100}
                    step={1}
                    size="small"
                    disabled={isSubmitting}
                    aria-label={`${table('points')}: ${student.name}`}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </TableCell>
        <TableCell className="min-w-44 align-top">
          <FormField
            control={form.control}
            name="attendance"
            render={({ field }) => (
              <FormItem>
                <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                  <FormControl>
                    <SelectTrigger
                      variant="small"
                      className="w-full"
                      aria-label={`${table('attendance')}: ${student.name}`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(ExaminationAttendanceStatus).map((value) => (
                      <SelectItem key={value} value={value}>
                        {table(`attendanceValues.${value}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </TableCell>
        <TableCell className="align-top">{student.notes || EMPTY_VALUE}</TableCell>
        <TableCell className="align-top">
          <form id={formId} onSubmit={handleSave}>
            <Button type="submit" size="small" variant="secondary" disabled={!isDirty} loading={isSubmitting}>
              {t('save')}
            </Button>
          </form>
        </TableCell>
      </TableRow>
    </Form>
  );
};
