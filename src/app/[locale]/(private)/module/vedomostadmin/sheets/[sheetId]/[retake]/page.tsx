import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { type SearchParams } from 'nuqs/server';
import { type ReactNode } from 'react';

import { getSessionAdministrationSheet } from '@/actions/session-administration.actions';
import { SessionAdministrationContent } from '@/app/[locale]/(private)/module/vedomostadmin/components/session-administration-content';
import { EyeRegular } from '@/app/images';
import { Heading2 } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDateOrPlaceholder } from '@/lib/utils';
import { ExaminationAttendanceStatus } from '@/types/models/session-administration';

import { AssessmentName } from '../../../components/assessment-name';
import {
  buildSessionAdministrationHref,
  lecturerHref,
  listHref,
  loadSheetSearchParams,
  sheetPath,
} from '../../../search-params';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ sheetId: string; retake: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { sheetId, retake } = await params;

  const query = await loadSheetSearchParams(searchParams);
  const { course, employeeId } = query;
  const [data, t] = await Promise.all([
    getSessionAdministrationSheet(employeeId ? 0 : course, sheetId, Number(retake)),
    getTranslations('private.session-administration'),
  ]);
  if (!data) {
    notFound();
  }
  const { sheet, students } = data;

  const fields: [string, ReactNode][] = [
    [t('number'), sheet.number],
    [t('group'), sheet.group],
    [t('opensAt'), formatDateOrPlaceholder(sheet.opensAt, 'YYYY-MM-DD HH:mm:ss')],
    [t('examAt'), formatDateOrPlaceholder(sheet.examAt, 'YYYY-MM-DD HH:mm:ss')],
    [t('closesAt'), formatDateOrPlaceholder(sheet.closesAt, 'YYYY-MM-DD HH:mm:ss')],
    [t('assessment'), <AssessmentName key="assessment" type={sheet.assessmentType} name={sheet.assessment} />],
    [t('retake'), t(sheet.retake === 0 ? 'main' : 'retakeOption', { number: sheet.retake })],
    [t('discipline'), sheet.discipline],
    [t('lecturerName'), sheet.lecturer],
  ];

  const backToList = listHref({ ...query, course: course || 1 });
  const lecturer = employeeId
    ? [lecturerHref({ ...query, course: course || 1 }, employeeId), sheet.lecturer ?? t('lecturer')]
    : null;
  const title = [sheet.discipline, sheet.group].filter(Boolean).join(', ') || t('sheet');

  return (
    <SessionAdministrationContent
      pageTitle={title}
      listHref={backToList}
      breadcrumbs={lecturer ? [lecturer] : []}
      back={lecturer ? { href: lecturer[0], label: 'backToLecturer' } : { href: backToList, label: 'backToSheets' }}
    >
      <Heading2 className="text-xl leading-tight lg:text-xl lg:leading-tight">{sheet.discipline}</Heading2>
      <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {fields.map(([label, value]) => (
          <div key={label} className="space-y-1">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value ?? EMPTY_VALUE}</dd>
          </div>
        ))}
      </dl>
      <Table className="min-w-[43rem] [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead>{t('rowNumber')}</TableHead>
            <TableHead className="w-[30%]">{t('name')}</TableHead>
            <TableHead>{t('points')}</TableHead>
            <TableHead>{t('status')}</TableHead>
            <TableHead className="w-[30%]">{t('notes')}</TableHead>
            <TableHead>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                {t('empty')}
              </TableCell>
            </TableRow>
          )}
          {students.map((student, index) => {
            const href = buildSessionAdministrationHref(
              sheetPath(sheetId, retake) + '/students/' + encodeURIComponent(student.id),
              query,
            );

            return (
              <TableRow key={student.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>
                  <Link className="text-basic-blue underline" href={href}>
                    {student.name}
                  </Link>
                </TableCell>
                <TableCell>{student.mark ?? EMPTY_VALUE}</TableCell>
                <TableCell>
                  {student.attendance ? (
                    <Badge
                      variant={student.attendance === ExaminationAttendanceStatus.Attended ? 'blue' : 'error'}
                      className="border"
                    >
                      {t(`attendanceValues.${student.attendance}`)}
                    </Badge>
                  ) : (
                    EMPTY_VALUE
                  )}
                </TableCell>
                <TableCell>{student.notes ?? EMPTY_VALUE}</TableCell>
                <TableCell>
                  <Button asChild variant="secondary" size="small" icon={<EyeRegular />} className="px-2 py-1.5">
                    <Link href={href}>{t('view')}</Link>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </SessionAdministrationContent>
  );
}
