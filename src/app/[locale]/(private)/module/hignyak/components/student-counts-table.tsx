import { getTranslations } from 'next-intl/server';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { getEducationLevelLabel } from '@/lib/education-level.utils';
import { type DnvrAttestationReport, type DnvrStudentCount } from '@/types/models/dnvr-reporting';

import { type AttestationPeriod, getAttestationPath } from '../routes';

export async function StudentCountsTable({
  rows,
  report,
  period,
  detail,
}: {
  rows: DnvrStudentCount[];
  report: DnvrAttestationReport | null;
  period?: AttestationPeriod;
  detail: boolean;
}) {
  const [t, tEnums] = await Promise.all([getTranslations('private.dnvr-reporting'), getTranslations('global.enums')]);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('faculty')}</TableHead>
          <TableHead>{t('course')}</TableHead>
          <TableHead>{t('educationLevel')}</TableHead>
          <TableHead>{t(detail ? 'disciplineAndGroup' : 'students')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow>
            <TableCell colSpan={4}>{t('empty')}</TableCell>
          </TableRow>
        )}
        {rows.map((row) => (
          <TableRow
            key={JSON.stringify([
              row.faculty,
              row.facultyAbbreviation,
              row.course,
              row.educationLevel,
              row.masterProgramType,
              row.disciplineAndGroup,
            ])}
          >
            <TableCell>{row.facultyAbbreviation || row.faculty}</TableCell>
            <TableCell>{row.course}</TableCell>
            <TableCell>{getEducationLevelLabel(tEnums, row)}</TableCell>
            <TableCell>
              {detail ? (
                row.disciplineAndGroup
              ) : row.facultyId && report && period ? (
                <Link
                  className="underline"
                  href={{
                    pathname: getAttestationPath(report),
                    query: {
                      period,
                      facultyId: row.facultyId,
                      ...(row.educationLevel && { educationLevel: row.educationLevel }),
                      ...(row.masterProgramType && { masterProgramType: row.masterProgramType }),
                      course: row.course,
                    },
                  }}
                >
                  {row.studentCount}
                </Link>
              ) : (
                row.studentCount
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
