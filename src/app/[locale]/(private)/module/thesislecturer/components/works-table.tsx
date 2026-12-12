'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { ThesisSupervisor, ThesisWorkSummary } from '@/types/models/thesis';

import { AdmissionBadge } from './admission-badge';
import { AssignDialog } from './assign-dialog';
import { DefenceSummary } from './defence-summary';
import { StudentLink } from './student-link';
import { UnassignDialog } from './unassign-dialog';

interface Props {
  campaignId: number;
  works: ThesisWorkSummary[];
  supervisors: ThesisSupervisor[];
  canManage: boolean;
}

export const WorksTable = ({ campaignId, works, supervisors, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.works');
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, works);
  const [assignTarget, setAssignTarget] = useState<ThesisWorkSummary | null>(null);
  const [unassignTarget, setUnassignTarget] = useState<ThesisWorkSummary | null>(null);

  if (works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">#</TableHead>
            <TableHead>{t('student')}</TableHead>
            <TableHead>{t('group')}</TableHead>
            <TableHead>{t('supervisor')}</TableHead>
            <TableHead>{t('state')}</TableHead>
            <TableHead>{t('defence')}</TableHead>
            <Show when={canManage}>
              <TableHead className="text-right">{t('actions')}</TableHead>
            </Show>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedItems.map((work, index) => (
            <TableRow key={work.studentId}>
              <TableCell>{offset + index + 1}</TableCell>
              <TableCell>
                <StudentLink campaignId={campaignId} work={work} />
                <Show when={work.inStudyPlan === false}>
                  <Badge variant="orange" className="ml-2">
                    {t('not-in-plan')}
                  </Badge>
                </Show>
              </TableCell>
              <TableCell>{work.groupName}</TableCell>
              <TableCell>{work.assignmentState === 'Assigned' ? work.supervisorName : '—'}</TableCell>
              <TableCell>
                <Badge variant={work.assignmentState === 'Assigned' ? 'success' : 'neutral'}>
                  {t(`assignment.${work.assignmentState}`)}
                </Badge>
              </TableCell>
              <TableCell>
                <AdmissionBadge admission={work.admission} />
                <DefenceSummary defence={work.defence} className="my-1 text-xs text-neutral-600" />
              </TableCell>
              <Show when={canManage}>
                <TableCell className="text-right whitespace-nowrap">
                  <Show when={work.inStudyPlan !== false}>
                    <Button variant="secondary" size="small" onClick={() => setAssignTarget(work)}>
                      {work.assignmentState === 'Assigned' ? t('change') : t('assign')}
                    </Button>
                  </Show>
                  <Show when={work.assignmentState === 'Assigned'}>
                    <Button variant="tertiary" size="small" className="ml-2" onClick={() => setUnassignTarget(work)}>
                      {t('unassign')}
                    </Button>
                  </Show>
                </TableCell>
              </Show>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Show when={works.length > PAGE_SIZE_DEFAULT}>
        <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={works.length} />
      </Show>
      <AssignDialog
        campaignId={campaignId}
        work={assignTarget}
        supervisors={supervisors}
        onClose={() => setAssignTarget(null)}
      />
      <UnassignDialog campaignId={campaignId} work={unassignTarget} onClose={() => setUnassignTarget(null)} />
    </>
  );
};
