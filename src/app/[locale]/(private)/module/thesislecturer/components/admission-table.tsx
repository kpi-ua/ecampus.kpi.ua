'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { setThesisMarks } from '@/actions/thesis.actions';
import { AdmissionBadge } from '@/components/thesis/admission-badge';
import { MARK_BADGE } from '@/components/thesis/constants';
import { useGetItemName, useThesisAction } from '@/components/thesis/hooks';
import { MarkMenu } from '@/components/thesis/mark-menu';
import { ReturnMarkDialog } from '@/components/thesis/return-mark-dialog';
import { getAvailableMarkStates } from '@/components/thesis/utils/get-available-mark-states';
import { findMark, getMarkState, indexMarks } from '@/components/thesis/utils/marks';
import { Description, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { EMPTY_VALUE, PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import {
  ThesisCampaignItem,
  ThesisCardItem,
  ThesisMarkState,
  ThesisStudentMark,
  ThesisWorkSummary,
} from '@/types/models/thesis';

import { useStudentSelection } from '../hooks';
import { StudentCell } from './work-cells';

const BULK_STATES = ['Done', 'NotDone', 'NotNeeded'] as const satisfies readonly ThesisMarkState[];
type BulkState = (typeof BULK_STATES)[number];

/** Only its supervisor marks a supervisor's item done, so the coordinator is not offered that. */
const getBulkStates = (item: ThesisCampaignItem | undefined): readonly BulkState[] =>
  item?.markedBy === 'Supervisor' ? BULK_STATES.filter((state) => state !== 'Done') : BULK_STATES;

interface Props {
  campaignId: number;
  items: ThesisCampaignItem[];
  works: ThesisWorkSummary[];
  marks: ThesisStudentMark[];
  /** The coordinator of an active campaign. */
  canManage: boolean;
}

/** The marks of the admission items, a column per item. */
export const AdmissionTable = ({ campaignId, items, works, marks, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.admission');
  const tMark = useTranslations('private.thesislecturer.mark');
  const getItemName = useGetItemName();
  const { runAction, pending: applying } = useThesisAction();
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, works);
  const { selectedIds, isPageSelected, togglePage, toggleStudent, clearSelection } = useStudentSelection(
    paginatedItems.map((work) => work.studentId),
  );
  const [bulkItemKey, setBulkItemKey] = useState('');
  const [bulkState, setBulkState] = useState<BulkState | ''>('');
  const [markToReturn, setMarkToReturn] = useState<{ work: ThesisWorkSummary; item: ThesisCampaignItem } | null>(null);

  const admissionItems = useMemo(() => items.filter((item) => item.section === 'Admission'), [items]);
  const markIndex = useMemo(() => indexMarks(marks), [marks]);

  const bulkStates = getBulkStates(admissionItems.find((item) => item.key === bulkItemKey));

  const getCardItem = (work: ThesisWorkSummary, item: ThesisCampaignItem): ThesisCardItem => ({
    item,
    mark: findMark(markIndex, work.studentId, item.key),
    canMark: canManage && item.markedBy === 'Coordinator',
  });

  if (admissionItems.length === 0 || works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  const handleBulkItemChange = (key: string) => {
    setBulkItemKey(key);
    const states = getBulkStates(admissionItems.find((item) => item.key === key));
    if (bulkState && !states.includes(bulkState)) {
      setBulkState('');
    }
  };

  const handleBulkApply = async () => {
    if (!bulkItemKey || !bulkState) {
      return;
    }
    const applied = await runAction(() => setThesisMarks(campaignId, bulkItemKey, bulkState, selectedIds), {
      success: ({ marked, skipped }) => t('applied', { count: marked, skipped }),
    });
    if (applied) {
      clearSelection();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Show when={canManage}>
        <div className="flex flex-wrap items-end gap-2">
          <Select value={bulkItemKey} onValueChange={handleBulkItemChange}>
            <SelectTrigger variant="small" className="w-64">
              <SelectValue placeholder={t('item')} />
            </SelectTrigger>
            <SelectContent>
              {admissionItems.map((item) => (
                <SelectItem key={item.key} value={item.key}>
                  {getItemName(item)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={bulkState} onValueChange={(value) => setBulkState(value as BulkState)}>
            <SelectTrigger variant="small" className="w-56">
              <SelectValue placeholder={t('state')} />
            </SelectTrigger>
            <SelectContent>
              {bulkStates.map((state) => (
                <SelectItem key={state} value={state}>
                  {tMark(`state.${state}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="small"
            loading={applying}
            disabled={!bulkItemKey || !bulkState || selectedIds.length === 0}
            onClick={handleBulkApply}
          >
            {t('apply', { count: selectedIds.length })}
          </Button>
        </div>
      </Show>
      <Table>
        <TableHeader>
          <TableRow>
            <Show when={canManage}>
              <TableHead className="w-10">
                <Checkbox
                  checked={isPageSelected}
                  onCheckedChange={(checked) => togglePage(checked === true)}
                  aria-label={t('select-all')}
                />
              </TableHead>
            </Show>
            <TableHead className="w-12">#</TableHead>
            <TableHead>{t('student')}</TableHead>
            {admissionItems.map((item) => (
              <TableHead key={item.key} className="text-center whitespace-normal">
                {getItemName(item)}
                {item.required && ' *'}
              </TableHead>
            ))}
            <TableHead>{t('admitted')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedItems.map((work, index) => (
            <TableRow key={work.studentId}>
              <Show when={canManage}>
                <TableCell>
                  <Checkbox
                    checked={selectedIds.includes(work.studentId)}
                    onCheckedChange={() => toggleStudent(work.studentId)}
                    aria-label={work.fullName}
                  />
                </TableCell>
              </Show>
              <TableCell>{offset + index + 1}</TableCell>
              <StudentCell campaignId={campaignId} work={work} />
              {admissionItems.map((item) => {
                const cardItem = getCardItem(work, item);
                const state = getMarkState(cardItem.mark);
                const availableStates = getAvailableMarkStates(cardItem, canManage);
                return (
                  <TableCell key={item.key} className="text-center">
                    {availableStates.length > 0 ? (
                      <MarkMenu
                        campaignId={campaignId}
                        studentId={work.studentId}
                        itemKey={item.key}
                        states={availableStates}
                        label={tMark(`short.${state}`)}
                        onReturn={() => setMarkToReturn({ work, item })}
                      />
                    ) : (
                      <Badge variant={MARK_BADGE[state]} title={tMark(`state.${state}`)}>
                        {tMark(`short.${state}`)}
                      </Badge>
                    )}
                  </TableCell>
                );
              })}
              <TableCell>{work.admission ? <AdmissionBadge admission={work.admission} /> : EMPTY_VALUE}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Show when={works.length > PAGE_SIZE_DEFAULT}>
        <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={works.length} />
      </Show>
      <Description className="my-0">{t('legend')}</Description>
      {markToReturn && (
        <ReturnMarkDialog
          campaignId={campaignId}
          work={markToReturn.work}
          item={markToReturn.item}
          onClose={() => setMarkToReturn(null)}
        />
      )}
    </div>
  );
};
