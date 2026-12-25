import { type SearchParams } from 'nuqs/server';
import { range } from 'radash';

import { getDeansOfficeGroups, getDeansOfficeStudents } from '@/actions/deans-office.actions';
import { Paragraph } from '@/components/typography';

import { AddStudentDialog } from './components/add-student-dialog';
import { DeansOfficeSelect } from './components/deans-office-select';
import { ExportButton } from './components/export-button';
import { OfficeSummary } from './components/office-summary';
import { RosterTable } from './components/roster-table';
import { loadDeansOfficeFilters } from './load-filters';

export default async function RosterPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { params, options, t, departmentId } = await loadDeansOfficeFilters(searchParams);

  if (!options.faculties.length) {
    return <Paragraph>{t('noFaculty')}</Paragraph>;
  }

  const { course, groupId } = params;
  const groups = departmentId && course && course <= 6 ? await getDeansOfficeGroups(departmentId, course) : [];
  const selectedGroup = groups.find((group) => group.id === groupId);
  const students = selectedGroup ? await getDeansOfficeStudents(selectedGroup.id) : [];

  return (
    <>
      <OfficeSummary title={t('roster')}>
        {selectedGroup && (
          <>
            <AddStudentDialog key={selectedGroup.id} group={selectedGroup} groups={groups} />
            <ExportButton
              key={'export-' + selectedGroup.id}
              kind="roster"
              label={t('export')}
              query={{ groupId: selectedGroup.id }}
            />
          </>
        )}
      </OfficeSummary>
      <RosterTable key={selectedGroup?.id} group={selectedGroup} groups={groups} students={students}>
        <DeansOfficeSelect inline name="departmentId" label={t('graduating')} options={options.departments} />
        <DeansOfficeSelect
          inline
          name="course"
          label={t('course')}
          options={Array.from(range(1, 6), (id) => ({ id, name: String(id) }))}
        />
        <DeansOfficeSelect inline name="groupId" label={t('group')} options={groups} />
      </RosterTable>
    </>
  );
}
