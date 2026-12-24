import { type SearchParams } from 'nuqs/server';

import { getDeansOfficeDisciplines, getDeansOfficePrograms } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { AttestationFilters } from '../components/attestation-filters';
import { DeansOfficeSelect } from '../components/deans-office-select';
import { OfficeSummary } from '../components/office-summary';
import { loadDeansOfficeFilters } from '../load-filters';
import { DisciplineTable } from './components/discipline-table';

export default async function DisciplineSettingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { params, options, t, departmentId, semester, periodTypeId } = await loadDeansOfficeFilters(searchParams);

  if (!options.faculties.length) {
    return <Paragraph>{t('noFaculty')}</Paragraph>;
  }

  const programs = departmentId ? await getDeansOfficePrograms(departmentId) : [];
  const programId = programs.find((program) => program.id === params.programId)?.id;
  const department = options.departments.find((item) => item.id === departmentId)?.name;
  const filters = departmentId && programId ? { departmentId, programId } : null;
  const [rows, missingRows] = await Promise.all([
    filters ? getDeansOfficeDisciplines(filters) : null,
    filters && periodTypeId ? getDeansOfficeDisciplines({ ...filters, semester, periodTypeId }) : null,
  ]);

  return (
    <>
      <OfficeSummary title={t('disciplines')} faculties={options.faculties} />

      <div className="grid items-end gap-4 sm:grid-cols-2">
        <DeansOfficeSelect name="departmentId" label={t('graduating')} options={options.departments} />
        <DeansOfficeSelect name="programId" label={t('program')} options={programs} />
      </div>

      <Tabs defaultValue="all" className="min-w-0">
        <div className="overflow-x-auto">
          <TabsList size="small" aria-label={t('disciplines')}>
            <TabsTrigger value="all">{t('disciplineSettings')}</TabsTrigger>
            <TabsTrigger value="missing">{t('missing')}</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="all" className="mt-6 min-w-0">
          <DisciplineTable rows={rows} department={department} />
        </TabsContent>
        <TabsContent value="missing" className="mt-6 min-w-0">
          <div className="mb-6 grid items-end gap-4 sm:grid-cols-2">
            <AttestationFilters semester={semester} periodTypeId={periodTypeId} periodTypes={options.periodTypes} />
          </div>
          <DisciplineTable rows={missingRows} department={department} />
        </TabsContent>
      </Tabs>
    </>
  );
}
