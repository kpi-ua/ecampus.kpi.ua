'use client';

import { useTranslations } from 'next-intl';
import { toggle } from 'radash';
import { useMemo, useState } from 'react';

import { setThesisMark } from '@/actions/thesis.actions';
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

import { MARK_BADGE } from '../constants';
import { useItemName, useThesisAction } from '../hooks';
import { PAGE_PARAMS } from '../search-params';
import { markOptions } from '../utils/mark-options';
import { findMark, indexMarks } from '../utils/marks';
import { AdmissionBadge } from './admission-badge';
import { MarkMenu } from './mark-menu';
import { StudentCell } from './work-cells';

const BULK_STATES = ['Done', 'NotDone', 'NotNeeded'] as const satisfies readonly ThesisMarkState[];

interface Props {
  campaignId: number;
  items: ThesisCampaignItem[];
  works: ThesisWorkSummary[];
  marks: ThesisStudentMark[];
  /** The coordinator of an active campaign. */
  canManage: boolean;
}

/** The tab «Допуск»: the marks of the admission items, a column per item. */
export const AdmissionTable = ({ campaignId, items, works, marks, canManage }: Props) => {
  const t = useTranslations('private.thesislecturer.admission');
  const tMark = useTranslations('private.thesislecturer.mark');
  const itemName = useItemName();
  const { run, pending: applying } = useThesisAction();
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, works, PAGE_PARAMS.admission);
  const [selected, setSelected] = useState<number[]>([]);
  const [bulkItem, setBulkItem] = useState('');
  const [bulkState, setBulkState] = useState<ThesisMarkState | ''>('');

  const admission = useMemo(() => items.filter((item) => item.section === 'Admission'), [items]);
  const markIndex = useMemo(() => indexMarks(marks), [marks]);

  // The coordinator marks their own items; a supervisor's item only gets «not needed» from them.
  const cardItem = (work: ThesisWorkSummary, item: ThesisCampaignItem): ThesisCardItem => ({
    item,
    mark: findMark(markIndex, work.studentId, item.key),
    canMark: canManage && item.markedBy === 'Coordinator',
  });

  if (admission.length === 0 || works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  const applyBulk = async () => {
    const item = admission.find((candidate) => candidate.key === bulkItem);
    if (!item || !bulkState) {
      return;
    }
    const targets = works.filter(
      (work) => selected.includes(work.studentId) && markOptions(cardItem(work, item), canManage).includes(bulkState),
    );
    let done = 0;
    let stoppedAt = '';
    const applied = await run(
      async () => {
        for (const work of targets) {
          const result = await setThesisMark(campaignId, work.studentId, item.key, bulkState, null);
          if (!result.ok) {
            stoppedAt = work.fullName;
            return result;
          }
          done += 1;
        }
        return { ok: true };
      },
      {
        success: () => t('applied', { count: done, skipped: selected.length - done }),
        failureTitle: () => t('stopped', { count: done, student: stoppedAt }),
      },
    );
    if (applied) {
      setSelected([]);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Show when={canManage}>
        <div className="flex flex-wrap items-end gap-2">
          <Select value={bulkItem} onValueChange={setBulkItem}>
            <SelectTrigger variant="small" className="w-64">
              <SelectValue placeholder={t('item')} />
            </SelectTrigger>
            <SelectContent>
              {admission.map((item) => (
                <SelectItem key={item.key} value={item.key}>
                  {itemName(item)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={bulkState} onValueChange={(value) => setBulkState(value as ThesisMarkState)}>
            <SelectTrigger variant="small" className="w-56">
              <SelectValue placeholder={t('state')} />
            </SelectTrigger>
            <SelectContent>
              {BULK_STATES.map((state) => (
                <SelectItem key={state} value={state}>
                  {tMark(`state.${state}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="small"
            loading={applying}
            disabled={!bulkItem || !bulkState || selected.length === 0}
            onClick={applyBulk}
          >
            {t('apply', { count: selected.length })}
          </Button>
        </div>
      </Show>
      <Table>
        <TableHeader>
          <TableRow>
            <Show when={canManage}>
              <TableHead className="w-10">
                <Checkbox
                  checked={works.length > 0 && selected.length === works.length}
                  onCheckedChange={(checked) =>
                    setSelected(checked === true ? works.map((work) => work.studentId) : [])
                  }
                  aria-label={t('select-all')}
                />
              </TableHead>
            </Show>
            <TableHead className="w-12">#</TableHead>
            <TableHead>{t('student')}</TableHead>
            {admission.map((item) => (
              <TableHead key={item.key} className="text-center whitespace-normal">
                {itemName(item)}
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
                    checked={selected.includes(work.studentId)}
                    onCheckedChange={() => setSelected((current) => toggle(current, work.studentId))}
                    aria-label={work.fullName}
                  />
                </TableCell>
              </Show>
              <TableCell>{offset + index + 1}</TableCell>
              <StudentCell campaignId={campaignId} work={work} />
              {admission.map((item) => {
                const cell = cardItem(work, item);
                const state = cell.mark?.state ?? 'NotDone';
                const options = markOptions(cell, canManage);
                return (
                  <TableCell key={item.key} className="text-center">
                    {options.length > 0 ? (
                      <MarkMenu
                        campaignId={campaignId}
                        studentId={work.studentId}
                        itemKey={item.key}
                        options={options}
                        label={tMark(`short.${state}`)}
                        studentName={work.fullName}
                        itemName={itemName(item)}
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
        <PaginationWithLinks
          page={page}
          pageSize={PAGE_SIZE_DEFAULT}
          totalCount={works.length}
          pageSearchParam={PAGE_PARAMS.admission}
        />
      </Show>
      <Description className="my-0">{t('legend')}</Description>
    </div>
  );
};
