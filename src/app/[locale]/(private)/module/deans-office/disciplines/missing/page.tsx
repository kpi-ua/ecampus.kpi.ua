import { type SearchParams } from 'nuqs/server';

import { DisciplineTable } from '../components/discipline-table';

export default function MissingAttestationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <DisciplineTable searchParams={searchParams} missing />;
}
