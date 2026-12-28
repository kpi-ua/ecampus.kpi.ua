import { getTranslations } from 'next-intl/server';

import { getDsrSheetFaculties } from '@/actions/dsr-sheets.actions';
import { Heading2 } from '@/components/typography';
import { Link } from '@/i18n/routing';

import { ReportTable } from '../../components/report-table';
import { getDsrSheetsPath, getSheetKind } from '../sheet-routes';

export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const kind = getSheetKind((await params).kind);
  const [t, faculties] = await Promise.all([getTranslations('private.dsr-reporting'), getDsrSheetFaculties(kind)]);
  const path = getDsrSheetsPath(kind);

  return (
    <>
      <Heading2>{t('sheetMonitoring')}</Heading2>
      <ReportTable
        headers={[t('faculty'), t('assessments'), t('createdSheets'), t('blockedSheets')]}
        rows={faculties.map((row) => ({
          id: `${row.faculty.id}:${row.assessment ?? ''}`,
          cells: [
            <Link key="faculty" className="underline" href={`${path}/faculties/${row.faculty.id}`}>
              {row.faculty.name}
            </Link>,
            row.assessment,
            row.createdCount,
            row.blockedCount,
          ],
        }))}
      />
    </>
  );
}
