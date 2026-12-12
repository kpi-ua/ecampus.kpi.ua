'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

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
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import {
  ThesisCampaignItem,
  ThesisCardItem,
  ThesisMark,
  ThesisMarkState,
  ThesisStudentMark,
  ThesisWorkSummary,
} from '@/types/models/thesis';

import { MARK_BADGE } from '../constants';
import { markOptions } from '../utils/mark-options';
import { AdmissionBadge } from './admission-badge';
import { MarkDialog, ReturnTarget } from './mark-dialog';
import { MarkMenu } from './mark-menu';
import { StudentLink } from './student-link';

const BULK_STATES: ThesisMarkState[] = ['Done', 'NotDone', 'NotNeeded'];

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
  const tErrors = useTranslations('private.thesislecturer.errors');
  const locale = useLocale();
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const { paginatedItems, page } = usePagination(PAGE_SIZE_DEFAULT, works);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulkItem, setBulkItem] = useState('');
  const [bulkState, setBulkState] = useState<ThesisMarkState | ''>('');
  const [applying, setApplying] = useState(false);
  const [returnTarget, setReturnTarget] = useState<ReturnTarget | null>(null);

  const admission = items.filter((item) => item.section === 'Admission');
  const itemName = (item: ThesisCampaignItem) => (locale === 'en' ? item.nameEn : item.name);

  const byStudent = new Map<number, Map<string, ThesisMark>>();
  for (const { studentId, mark } of marks) {
    const own = byStudent.get(studentId) ?? new Map<string, ThesisMark>();
    own.set(mark.itemKey, mark);
    byStudent.set(studentId, own);
  }

  // The coordinator marks their own items; a supervisor's item only gets «not needed» from them.
  const cardItem = (work: ThesisWorkSummary, item: ThesisCampaignItem): ThesisCardItem => ({
    item,
    mark: byStudent.get(work.studentId)?.get(item.key) ?? null,
    canMark: canManage && item.markedBy === 'Coordinator',
  });

  if (admission.length === 0 || works.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>;
  }

  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  const toggle = (studentId: number, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (checked) {
        next.add(studentId);
      } else {
        next.delete(studentId);
      }
      return next;
    });

  const applyBulk = async () => {
    const item = admission.find((candidate) => candidate.key === bulkItem);
    if (!item || !bulkState) {
      return;
    }
    const targets = works.filter(
      (work) => selected.has(work.studentId) && markOptions(cardItem(work, item), canManage).includes(bulkState),
    );
    setApplying(true);
    let done = 0;
    try {
      for (const work of targets) {
        const result = await setThesisMark(campaignId, work.studentId, item.key, bulkState, null);
        if (!result.ok) {
          toast({
            title: t('stopped', { count: done, student: work.fullName }),
            description: tErrors(result.code, { count: result.count ?? 0 }),
            variant: 'destructive',
          });
          return;
        }
        done += 1;
      }
      toast({ title: t('applied', { count: done, skipped: selected.size - done }) });
      setSelected(new Set());
    } catch {
      errorToast();
    } finally {
      setApplying(false);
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
            disabled={!bulkItem || !bulkState || selected.size === 0}
            onClick={applyBulk}
          >
            {t('apply', { count: selected.size })}
          </Button>
        </div>
      </Show>
      <Table>
        <TableHeader>
          <TableRow>
            <Show when={canManage}>
              <TableHead className="w-10">
                <Checkbox
                  checked={works.length > 0 && selected.size === works.length}
                  onCheckedChange={(checked) =>
                    setSelected(checked === true ? new Set(works.map((work) => work.studentId)) : new Set())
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
                    checked={selected.has(work.studentId)}
                    onCheckedChange={(checked) => toggle(work.studentId, checked === true)}
                    aria-label={work.fullName}
                  />
                </TableCell>
              </Show>
              <TableCell>{offset + index + 1}</TableCell>
              <TableCell>
                <StudentLink campaignId={campaignId} work={work} />
                <Description className="my-0 text-xs">{work.groupName}</Description>
              </TableCell>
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
                        onReturn={() =>
                          setReturnTarget({
                            studentId: work.studentId,
                            studentName: work.fullName,
                            itemKey: item.key,
                            itemName: itemName(item),
                          })
                        }
                      />
                    ) : (
                      <Badge variant={MARK_BADGE[state]} title={tMark(`state.${state}`)}>
                        {tMark(`short.${state}`)}
                      </Badge>
                    )}
                  </TableCell>
                );
              })}
              <TableCell>{work.admission ? <AdmissionBadge admission={work.admission} /> : '—'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Show when={works.length > PAGE_SIZE_DEFAULT}>
        <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={works.length} />
      </Show>
      <Description className="my-0">{t('legend')}</Description>
      <MarkDialog campaignId={campaignId} target={returnTarget} onClose={() => setReturnTarget(null)} />
    </div>
  );
};
