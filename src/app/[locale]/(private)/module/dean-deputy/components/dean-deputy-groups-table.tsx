'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Fragment, useMemo, useState } from 'react';

import { getDeputyDeanAgreements } from '@/actions/dean-deputy.actions';
import { DeputyDeanView } from '@/app/[locale]/(private)/module/dean-deputy/constants';
import { SpinnerGap } from '@/app/images';
import { Heading3, Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { FilterSelect } from '@/components/ui/filter-select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TableExpandButton } from '@/components/ui/table-expand-button';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { cn, formatDate, formatTime } from '@/lib/utils';

import { DeputyDeanAgreement, DeputyDeanGroup } from '../types';
import { getDeputyDeanReportPath } from '../utils/report-path';
import { DeputyDeanExport } from './dean-deputy-export';

interface Props {
  groups: DeputyDeanGroup[];
}

export const DeputyDeanGroupsTable = ({ groups }: Props) => {
  const t = useTranslations('private.dean-deputy');
  const [expandedGroupId, setExpandedGroupId] = useState<number | null>(null);
  const [agreementsByGroupId, setAgreementsByGroupId] = useState<Record<number, DeputyDeanAgreement[] | null>>({});
  const loadAgreementsMutation = useMutation({ mutationFn: getDeputyDeanAgreements });
  const { errorToast } = useServerErrorToast();

  const [selectedDepartmentName, setSelectedDepartmentName] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);

  const departmentOptions = useMemo(
    () =>
      [...new Set(groups.map((group) => group.department).filter(Boolean))]
        .sort()
        .map((value) => ({ value, label: value })),
    [groups],
  );
  const courseOptions = useMemo(
    () =>
      [...new Set(groups.map((group) => group.course))]
        .sort((a, b) => a - b)
        .map((value) => ({ value, label: String(value) })),
    [groups],
  );

  const activeDepartment =
    departmentOptions.find(({ value }) => value === selectedDepartmentName)?.value ??
    departmentOptions[0]?.value ??
    null;
  const filteredGroups = useMemo(
    () =>
      groups.filter(
        (group) =>
          (activeDepartment === null || group.department === activeDepartment) &&
          (selectedCourse === null || group.course === selectedCourse),
      ),
    [groups, activeDepartment, selectedCourse],
  );

  const handleGroupToggle = (groupId: number) => async () => {
    if (expandedGroupId === groupId) {
      setExpandedGroupId(null);
      return;
    }

    setExpandedGroupId(groupId);
    if (agreementsByGroupId[groupId]) {
      return;
    }

    try {
      const agreements = await loadAgreementsMutation.mutateAsync(groupId);
      setAgreementsByGroupId((current) => ({ ...current, [groupId]: agreements }));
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
          query={{ report: 'groups', department: activeDepartment, course: selectedCourse }}
          disabled={!filteredGroups.length}
        />
      </div>
      <div className="flex flex-wrap gap-6">
        <FilterSelect
          className="w-full max-w-md"
          label={t('columns.department')}
          value={activeDepartment}
          options={departmentOptions}
          onChange={setSelectedDepartmentName}
        />
        <FilterSelect
          className="w-56"
          label={t('columns.course')}
          allLabel={t('allCourses')}
          value={selectedCourse}
          options={courseOptions}
          onChange={setSelectedCourse}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <Heading4 className="text-base lg:text-base lg:leading-6">{t('views.groups')}</Heading4>
        <Show
          when={filteredGroups.length > 0}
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
              {filteredGroups.map((row) => (
                <Fragment key={row.group.id}>
                  <TableRow className={cn('[&>td]:py-2.5', expandedGroupId === row.group.id && 'border-b-0')}>
                    <TableCell className="break-words">{row.course}</TableCell>
                    <TableCell className="break-words">{row.group.name}</TableCell>
                    <TableCell className="break-words">{row.department}</TableCell>
                    <TableCell className="break-words">{row.curator}</TableCell>
                    <TableCell>
                      <TableExpandButton
                        expanded={expandedGroupId === row.group.id}
                        onToggle={handleGroupToggle(row.group.id)}
                      />
                    </TableCell>
                  </TableRow>
                  <Show when={expandedGroupId === row.group.id}>
                    <TableRow className="hover:bg-white">
                      <TableCell colSpan={5} className="px-4 py-0">
                        <Show
                          when={
                            !(loadAgreementsMutation.isPending && loadAgreementsMutation.variables === row.group.id)
                          }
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
                                {(agreementsByGroupId[row.group.id] ?? []).map((student) => (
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
                            <Show when={(agreementsByGroupId[row.group.id] ?? []).length === 0}>
                              <Paragraph className="py-6 text-center text-sm text-muted-foreground">
                                {agreementsByGroupId[row.group.id] === null ? t('accessDenied') : t('empty')}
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
