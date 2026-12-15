'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Fragment, useState } from 'react';

import { getDeputyDeanAgreements } from '@/actions/deputy-dean.actions';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/deputy-dean/constants';
import { SpinnerGap } from '@/app/images';
import { Heading3, Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TableExpandButton } from '@/components/ui/table-expand-button';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { cn, formatDate, formatTime } from '@/lib/utils';

import { DeputyDeanAgreement, DeputyDeanGroup } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';
import { DeputyDeanExport } from './deputy-dean-export';

interface Props {
  groups: DeputyDeanGroup[];
}

export const DeputyDeanGroupsTable = ({ groups }: Props) => {
  const t = useTranslations('private.deputy-dean');
  const [expandedGroupId, setExpandedGroupId] = useState<number | null>(null);
  const [studentsByGroup, setStudentsByGroup] = useState<Record<number, DeputyDeanAgreement[] | null>>({});
  const studentsMutation = useMutation({ mutationFn: getDeputyDeanAgreements });
  const { errorToast } = useServerErrorToast();

  const [department, setDepartment] = useState('all');
  const [course, setCourse] = useState('all');
  const departments = [...new Set(groups.map((row) => row.department).filter(Boolean))].sort();
  const courses = [...new Set(groups.map((row) => row.course))].sort((a, b) => a - b);
  const filtered = groups.filter(
    (row) =>
      (department === 'all' || row.department === department) && (course === 'all' || String(row.course) === course),
  );

  const toggleGroup = async (groupId: number) => {
    if (expandedGroupId === groupId) {
      setExpandedGroupId(null);
      return;
    }

    setExpandedGroupId(groupId);
    if (studentsByGroup[groupId]) {
      return;
    }

    try {
      const students = await studentsMutation.mutateAsync(groupId);
      setStudentsByGroup((current) => ({ ...current, [groupId]: students }));
    } catch {
      errorToast();
      setExpandedGroupId(null);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Heading3 className="text-xl lg:text-2xl lg:leading-xl">{t('sections.groups')}</Heading3>
        <DeputyDeanExport
          name="groups"
          rows={[
            [t('columns.course'), t('columns.group'), t('columns.department'), t('columns.curator')],
            ...filtered.map((row) => [row.course, row.group.name, row.department, row.curator]),
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-6">
        <div className="flex min-w-0 items-center gap-3">
          <label htmlFor="department">{t('columns.department')}</label>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger id="department" className="w-88 max-w-full min-w-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allDepartments')}</SelectItem>
              {departments.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="course">{t('columns.course')}</label>
          <Select value={course} onValueChange={setCourse}>
            <SelectTrigger id="course" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allCourses')}</SelectItem>
              {courses.map((year) => (
                <SelectItem key={year} value={String(year)}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <Heading4 className="text-base lg:text-base lg:leading-6">{t('views.groups')}</Heading4>
        <Show
          when={filtered.length > 0}
          fallback={<Paragraph className="py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>}
        >
          <Table className="min-w-[800px] table-fixed [&>thead_th]:h-10">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[9%]">{t('columns.course')}</TableHead>
                <TableHead className="w-[17%]">{t('columns.group')}</TableHead>
                <TableHead className="w-[36%]">{t('columns.department')}</TableHead>
                <TableHead>{t('columns.curator')}</TableHead>
                <TableHead className="w-16">
                  <span className="sr-only">{t('actions')}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <Fragment key={row.group.id}>
                  <TableRow className={cn('[&>td]:py-2.5', expandedGroupId === row.group.id && 'border-b-0')}>
                    <TableCell className="break-words">{row.course}</TableCell>
                    <TableCell className="break-words">{row.group.name}</TableCell>
                    <TableCell className="break-words">{row.department}</TableCell>
                    <TableCell className="break-words">{row.curator}</TableCell>
                    <TableCell>
                      <TableExpandButton
                        expanded={expandedGroupId === row.group.id}
                        onToggle={() => void toggleGroup(row.group.id)}
                      />
                    </TableCell>
                  </TableRow>
                  <Show when={expandedGroupId === row.group.id}>
                    <TableRow className="hover:bg-white">
                      <TableCell colSpan={5} className="px-4 py-0">
                        <Show
                          when={!(studentsMutation.isPending && studentsMutation.variables === row.group.id)}
                          fallback={
                            <div role="status" className="flex h-32 items-center justify-center">
                              <SpinnerGap className="size-8 text-basic-blue" />
                              <span className="sr-only">{t('loading')}</span>
                            </div>
                          }
                        >
                          <div className="overflow-hidden rounded-[12px] bg-neutral-50">
                            <Table className="table-fixed [&_td]:py-2.5 [&_th]:h-9 [&_tr]:border-0 [&_tr]:bg-transparent">
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="w-[42%]">{t('columns.fullName')}</TableHead>
                                  <TableHead className="w-[16%]">{t('columns.status')}</TableHead>
                                  <TableHead className="w-[22%]">{t('columns.agreementStatus')}</TableHead>
                                  <TableHead>{t('columns.acceptedAt')}</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {(studentsByGroup[row.group.id] ?? []).map((student) => (
                                  <TableRow key={student.studentId}>
                                    <TableCell className="break-words">
                                      <Link
                                        href={getDeputyDeanReportPath({
                                          view: DeputyDeanView.Results,
                                          groupId: student.group.id,
                                          studentId: student.studentId,
                                        })}
                                        className="text-basic-blue underline underline-offset-2"
                                      >
                                        {student.fullName}
                                      </Link>
                                    </TableCell>
                                    <TableCell className="break-words">{student.status}</TableCell>
                                    <TableCell className="break-words">
                                      {student.hasAgreement == null ? (
                                        <Badge variant="neutral" className="border">
                                          {t('unknown')}
                                        </Badge>
                                      ) : (
                                        <Badge
                                          className="border whitespace-nowrap"
                                          variant={student.hasAgreement ? 'success' : 'error'}
                                        >
                                          {student.hasAgreement
                                            ? t('values.agreed-without-date')
                                            : t('values.not-agreed')}
                                        </Badge>
                                      )}
                                    </TableCell>
                                    <TableCell>
                                      {student.acceptedAt
                                        ? [formatDate(student.acceptedAt), formatTime(student.acceptedAt)].join(', ')
                                        : EMPTY_VALUE}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                            <Show when={(studentsByGroup[row.group.id] ?? []).length === 0}>
                              <Paragraph className="py-6 text-center text-sm text-muted-foreground">
                                {studentsByGroup[row.group.id] === null ? t('accessDenied') : t('empty')}
                              </Paragraph>
                            </Show>
                          </div>
                        </Show>
                      </TableCell>
                    </TableRow>
                  </Show>
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </Show>
      </div>
    </>
  );
};
