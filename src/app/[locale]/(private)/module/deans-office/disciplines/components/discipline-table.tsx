import { type SearchParams } from 'nuqs/server';

import { getDeansOfficeDisciplines, getDeansOfficePrograms } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';
import { cn } from '@/lib/utils';

import { AttestationFilters } from '../../components/attestation-filters';
import { DeansOfficeSelect } from '../../components/deans-office-select';
import { OfficeSummary } from '../../components/office-summary';
import { loadDeansOfficeFilters } from '../../load-filters';
import { DisciplineEditor } from './discipline-editor';

export async function DisciplineTable({
  searchParams,
  missing = false,
}: {
  searchParams: Promise<SearchParams>;
  missing?: boolean;
}) {
  const { params, options, t, departmentId, semester, periodTypeId } = await loadDeansOfficeFilters(searchParams);

  if (!options.faculties.length) {
    return <Paragraph>{t('noFaculty')}</Paragraph>;
  }

  const programs = departmentId ? await getDeansOfficePrograms(departmentId) : [];
  const programId = programs.find((program) => program.id === params.programId)?.id;
  const filters = departmentId && programId && (!missing || periodTypeId) ? { departmentId, programId } : null;
  const rows = filters
    ? await getDeansOfficeDisciplines(missing ? { ...filters, semester, periodTypeId } : filters)
    : [];
  return (
    <>
      <OfficeSummary title={t('disciplines')} faculties={options.faculties} />
      <DisciplineEditor
        key={JSON.stringify([filters, semester, periodTypeId, missing])}
        rows={rows}
        missing={missing}
        department={options.departments.find((item) => item.id === departmentId)?.name}
        ready={!!filters}
      >
        <div className={cn('grid items-end gap-4 sm:grid-cols-2', missing && 'lg:grid-cols-4')}>
          <DeansOfficeSelect name="departmentId" label={t('graduating')} options={options.departments} />
          <DeansOfficeSelect name="programId" label={t('program')} options={programs} />
          {missing && (
            <AttestationFilters semester={semester} periodTypeId={periodTypeId} periodTypes={options.periodTypes} />
          )}
        </div>
      </DisciplineEditor>
    </>
  );
}
