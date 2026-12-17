import { getTranslations } from 'next-intl/server';
import { type SearchParams } from 'nuqs/server';

import { getSessionAdministrationSheets } from '@/actions/session-administration.actions';
import { Heading2 } from '@/components/typography';

import { SessionAdministrationContent } from './components/session-administration-content';
import { SessionSheetsTable } from './components/session-sheets-table';
import { listHref, loadSessionAdministrationSearchParams } from './search-params';

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await loadSessionAdministrationSearchParams(searchParams);
  const { course, employeeId } = query;
  const [sheets, t] = await Promise.all([
    getSessionAdministrationSheets(employeeId ? 0 : course, employeeId ?? undefined),
    getTranslations('private.session-administration'),
  ]);

  if (!employeeId) {
    return (
      <SessionAdministrationContent>
        <SessionSheetsTable key={course} sheets={sheets} />
      </SessionAdministrationContent>
    );
  }

  const lecturer = sheets.find((sheet) => sheet.lecturer)?.lecturer ?? t('lecturer');
  const backToList = listHref(query);

  return (
    <SessionAdministrationContent
      pageTitle={lecturer}
      listHref={backToList}
      back={{ href: backToList, label: 'backToSheets' }}
    >
      <Heading2 className="text-xl leading-tight lg:text-xl lg:leading-tight">{lecturer}</Heading2>
      <SessionSheetsTable key={employeeId} sheets={sheets} />
    </SessionAdministrationContent>
  );
}
