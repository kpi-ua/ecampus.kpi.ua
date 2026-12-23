'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { AdmissionBadge } from '@/components/thesis/admission-badge';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { EMPTY_VALUE, PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { ThesisCampaignItem, ThesisWorkSummary } from '@/types/models/thesis';

import { StudentCell, SupervisorCell } from './work-cells';

interface Props {
  campaignId: number;
  works: ThesisWorkSummary[];
  items: ThesisCampaignItem[];
  canManage: boolean;
  /** False while there is no board to place a student with. */
  canPlace: boolean;
  onPlace: (work: ThesisWorkSummary) => void;
}

/** The students not yet in a defence queue. */
export const WaitingList = ({ campaignId, works, items, canManage, canPlace, onPlace }: Props) => {
  const t = useTranslations('private.thesislecturer.boards');
  const waiting = useMemo(() => works.filter((work) => !work.defence && work.inStudyPlan), [works]);
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, waiting);

  return (
    <div className="flex flex-col gap-4">
      <Heading4 className="my-0">{t('waiting-title', { count: waiting.length })}</Heading4>
      {waiting.length === 0 ? (
        <Paragraph className="my-0 text-sm text-neutral-600">{t('waiting-empty')}</Paragraph>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('student')}</TableHead>
              <TableHead>{t('supervisor')}</TableHead>
              <TableHead>{t('admission')}</TableHead>
              <Show when={canManage}>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </Show>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedItems.map((work) => (
              <TableRow key={work.studentId}>
                <StudentCell campaignId={campaignId} work={work} />
                <SupervisorCell work={work} />
                <TableCell className="max-w-sm whitespace-normal">
                  {work.admission ? <AdmissionBadge admission={work.admission} items={items} /> : EMPTY_VALUE}
                </TableCell>
                <Show when={canManage}>
                  <TableCell className="text-right">
                    <Button
                      size="small"
                      variant="secondary"
                      disabled={!canPlace || work.admission?.admitted === false}
                      onClick={() => onPlace(work)}
                    >
                      {t('place')}
                    </Button>
                  </TableCell>
                </Show>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Show when={waiting.length > PAGE_SIZE_DEFAULT}>
        <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={waiting.length} />
      </Show>
      <Description className="my-0">{t('waiting-hint')}</Description>
    </div>
  );
};
