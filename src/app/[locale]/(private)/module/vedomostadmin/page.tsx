import { type SearchParams } from 'nuqs/server';

import { getSessionAdministrationSheets } from '@/actions/session-administration.actions';
import { Heading2 } from '@/components/typography';

import { SessionAdministrationContent } from './components/session-administration-content';
import { SessionSheetsTable } from './components/session-sheets-table';
import { loadSessionAdministrationSearchParams } from './search-params';

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { course, employeeId } = await loadSessionAdministrationSearchParams(searchParams);
  const sheets = await getSessionAdministrationSheets(employeeId ? 0 : course, employeeId ?? undefined);
  return (
    <SessionAdministrationContent
      backHref={employeeId ? { pathname: '/module/vedomostadmin', query: { course } } : undefined}
    >
      {employeeId && sheets[0]?.lecturer && (
        <Heading2 className="text-xl leading-tight lg:text-xl lg:leading-tight">{sheets[0].lecturer}</Heading2>
      )}
      <SessionSheetsTable
        key={`${course}:${employeeId ?? ''}`}
        sheets={sheets}
        course={course}
        employeeId={employeeId}
      />
    </SessionAdministrationContent>
  );
}
