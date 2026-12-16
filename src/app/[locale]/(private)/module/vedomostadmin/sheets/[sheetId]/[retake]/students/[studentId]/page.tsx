import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { type SearchParams } from 'nuqs/server';

import { getSessionAdministrationMarks, getSessionAdministrationSheet } from '@/actions/session-administration.actions';
import { SessionAdministrationContent } from '@/app/[locale]/(private)/module/vedomostadmin/components/session-administration-content';
import { Heading2 } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';

import { AssessmentName } from '../../../../../components/assessment-name';
import {
  buildSessionAdministrationHref,
  lecturerHref,
  listHref,
  loadSheetSearchParams,
  sheetPath,
} from '../../../../../search-params';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ sheetId: string; retake: string; studentId: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { sheetId, retake, studentId } = await params;

  const query = await loadSheetSearchParams(searchParams);
  const { course, employeeId } = query;
  const [result, details, t] = await Promise.all([
    getSessionAdministrationMarks(employeeId ? 0 : course, sheetId, Number(retake), studentId),
    getSessionAdministrationSheet(employeeId ? 0 : course, sheetId, Number(retake)),
    getTranslations('private.session-administration'),
  ]);

  if (!result) {
    notFound();
  }

  const listQuery = { ...query, course: course || 1 };
  const sheetHref = buildSessionAdministrationHref(sheetPath(sheetId, retake), query);
  const sheet = details?.sheet;
  const sheetTitle = [sheet?.discipline, sheet?.group].filter(Boolean).join(', ') || t('sheet');
  const breadcrumbs = [
    ...(employeeId ? [[lecturerHref(listQuery, employeeId), sheet?.lecturer ?? t('lecturer')]] : []),
    [sheetHref, sheetTitle],
  ];

  return (
    <SessionAdministrationContent
      pageTitle={result.name || t('studentMarks')}
      listHref={listHref(listQuery)}
      breadcrumbs={breadcrumbs}
      back={{ href: sheetHref, label: 'backToStudents' }}
    >
      <Heading2 className="text-xl leading-tight lg:text-xl lg:leading-tight">
        {result.name || t('studentMarks')}
      </Heading2>
      <Table className="min-w-[28rem] [&_th]:h-10">
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">{t('rowNumber')}</TableHead>
            <TableHead className="w-full">{t('discipline')}</TableHead>
            <TableHead className="whitespace-nowrap">{t('assessment')}</TableHead>
            <TableHead>{t('mark')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {result.marks.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                {t('empty')}
              </TableCell>
            </TableRow>
          )}
          {result.marks.map((row, index) => (
            <TableRow key={index}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{row.discipline}</TableCell>
              <TableCell>
                <AssessmentName type={row.assessmentType} name={row.assessment} />
              </TableCell>
              <TableCell>{row.mark ?? EMPTY_VALUE}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SessionAdministrationContent>
  );
}
