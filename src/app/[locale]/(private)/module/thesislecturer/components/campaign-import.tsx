'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { importThesisSpreadsheet } from '@/actions/thesis.actions';
import { Description, Heading5, Heading6, Paragraph } from '@/components/typography';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { ThesisImportPlan, ThesisImportReport, ThesisImportStudent } from '@/types/models/thesis';

import { TOPIC_BADGE } from '../constants';

const XLSX_TYPES = '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const PLAN_ATTENTION = new Set(['Differs', 'NotFound', 'Ambiguous', 'Duplicate']);
const ASSIGNMENT_ATTENTION = new Set([
  'OtherInModule',
  'SupervisorNotFound',
  'SupervisorAmbiguous',
  'NoPlan',
  'NoPlace',
]);
const TOPIC_ATTENTION = new Set(['InModule', 'SetWithoutOrder', 'TooLong']);

const planNeedsAttention = (plan: ThesisImportPlan) => PLAN_ATTENTION.has(plan.outcome);

const rowNeedsAttention = (row: ThesisImportStudent) =>
  row.match !== 'Matched' ||
  (!!row.assignment && ASSIGNMENT_ATTENTION.has(row.assignment)) ||
  (!!row.topic && TOPIC_ATTENTION.has(row.topic));

const outcomeBadge = (outcome: string, attention: boolean) =>
  attention ? 'orange' : outcome === 'Same' ? 'neutral' : 'success';

interface Props {
  campaignId: number;
}

/**
 * The one-time transfer from the department's spreadsheet (FR-13, 7.1): the coordinator checks the file first,
 * which changes nothing, then transfers. The report lists what each row of the sheet gives; the rows that need
 * attention are entered by hand.
 */
export const CampaignImport = ({ campaignId }: Props) => {
  const t = useTranslations('private.thesislecturer.import');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const tTopic = useTranslations('private.thesislecturer.topics.state-name');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderDate, setOrderDate] = useState('');
  const [report, setReport] = useState<ThesisImportReport | null>(null);
  const [checked, setChecked] = useState(false);
  const [running, setRunning] = useState<'check' | 'apply' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [onlyAttention, setOnlyAttention] = useState(true);

  const changeInput = (update: () => void) => {
    update();
    setChecked(false);
  };

  const run = async (apply: boolean) => {
    if (!file) {
      return;
    }
    if (!orderNumber.trim() !== !orderDate) {
      toast({ title: t('order-both'), variant: 'destructive' });
      return;
    }

    const form = new FormData();
    form.set('file', file);
    form.set('orderNumber', orderNumber);
    form.set('orderDate', orderDate);

    setRunning(apply ? 'apply' : 'check');
    try {
      const result = await importThesisSpreadsheet(campaignId, form, apply);
      if (result.ok) {
        setReport(result.report);
        setChecked(!apply);
        if (apply) {
          setConfirming(false);
          toast({ title: t('done') });
        }
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setRunning(null);
    }
  };

  const plans = report?.plans.filter((p) => !onlyAttention || planNeedsAttention(p)) ?? [];
  const students = report?.students.filter((s) => !onlyAttention || rowNeedsAttention(s)) ?? [];
  const applied = String(report?.applied ?? false);

  return (
    <div className="mb-8 flex flex-col gap-4">
      <div>
        <Heading5 className="mt-0 mb-1">{t('title')}</Heading5>
        <Description className="my-0">{t('hint')}</Description>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor="thesis-import-file">{t('file')}</Label>
          <Input
            id="thesis-import-file"
            type="file"
            accept={XLSX_TYPES}
            className="w-80"
            onChange={(e) => changeInput(() => setFile(e.target.files?.[0] ?? null))}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="thesis-import-order-number">{t('order-number')}</Label>
          <Input
            id="thesis-import-order-number"
            className="w-44"
            value={orderNumber}
            onChange={(e) => changeInput(() => setOrderNumber(e.target.value))}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="thesis-import-order-date">{t('order-date')}</Label>
          <Input
            id="thesis-import-order-date"
            type="date"
            className="w-44"
            value={orderDate}
            onChange={(e) => changeInput(() => setOrderDate(e.target.value))}
          />
        </div>
        <Button variant="secondary" disabled={!file} loading={running === 'check'} onClick={() => run(false)}>
          {t('check')}
        </Button>
        <Button disabled={!checked || running !== null} onClick={() => setConfirming(true)}>
          {t('apply')}
        </Button>
      </div>
      <Description className="my-0">{t('order-hint')}</Description>

      <Show when={!!report}>
        {report && (
          <div className="flex flex-col gap-4">
            <Paragraph className="my-0 text-sm">
              {t('summary', {
                applied,
                plans: report.plans.filter((p) => p.outcome === 'Set').length,
                assigned: report.students.filter((s) => s.assignment === 'Assigned').length,
                topics: report.students.filter((s) => s.topic === 'Set' || s.topic === 'SetWithoutOrder').length,
                rows: report.students.length,
                matched: report.students.filter((s) => s.match === 'Matched').length,
              })}{' '}
              {t('attention-count', {
                count:
                  report.plans.filter(planNeedsAttention).length + report.students.filter(rowNeedsAttention).length,
              })}
            </Paragraph>
            <div className="flex items-center gap-2">
              <Checkbox
                id="thesis-import-attention"
                checked={onlyAttention}
                onCheckedChange={(value) => setOnlyAttention(value === true)}
              />
              <Label htmlFor="thesis-import-attention">{t('only-attention')}</Label>
            </div>

            <Show when={report.plans.length > 0}>
              <Heading6 className="my-0">{t('plans-title')}</Heading6>
              {plans.length === 0 ? (
                <Paragraph className="my-0 text-sm text-muted-foreground">{t('nothing')}</Paragraph>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('columns.row')}</TableHead>
                      <TableHead>{t('columns.supervisor')}</TableHead>
                      <TableHead>{t('columns.places')}</TableHead>
                      <TableHead>{t('columns.result')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plans.map((plan) => (
                      <TableRow key={plan.row}>
                        <TableCell>{plan.row}</TableCell>
                        <TableCell>
                          {plan.name}
                          <Show when={!!plan.supervisorName}>
                            <Description className="my-0 text-xs">{plan.supervisorName}</Description>
                          </Show>
                        </TableCell>
                        <TableCell>{plan.places}</TableCell>
                        <TableCell>
                          <Badge variant={outcomeBadge(plan.outcome, planNeedsAttention(plan))}>
                            {t(`plan.${plan.outcome}`, { applied, places: plan.modulePlaces ?? 0 })}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Show>

            <Heading6 className="my-0">{t('students-title')}</Heading6>
            {students.length === 0 ? (
              <Paragraph className="my-0 text-sm text-muted-foreground">{t('nothing')}</Paragraph>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('columns.row')}</TableHead>
                    <TableHead>{t('columns.group')}</TableHead>
                    <TableHead>{t('columns.student')}</TableHead>
                    <TableHead>{t('columns.supervisor')}</TableHead>
                    <TableHead>{t('columns.topic')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((row) => (
                    <TableRow key={row.row}>
                      <TableCell>{row.row}</TableCell>
                      <TableCell>{row.groupName}</TableCell>
                      <TableCell>
                        {row.fullName}
                        <Show when={row.match !== 'Matched'}>
                          <Badge variant="orange" className="mt-1 block w-fit">
                            {t(`match.${row.match}`)}
                          </Badge>
                        </Show>
                      </TableCell>
                      <TableCell>
                        {row.supervisor ?? t('none')}
                        <Show when={!!row.supervisorName}>
                          <Description className="my-0 text-xs">{row.supervisorName}</Description>
                        </Show>
                        {row.assignment && (
                          <Badge
                            variant={outcomeBadge(row.assignment, ASSIGNMENT_ATTENTION.has(row.assignment))}
                            className="mt-1 block w-fit"
                          >
                            {t(`assignment.${row.assignment}`, { applied, name: row.moduleSupervisorName ?? '' })}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {row.topicState ? (
                          <Badge variant={TOPIC_BADGE[row.topicState]} className="block w-fit">
                            {tTopic(row.topicState)}
                          </Badge>
                        ) : (
                          t('none')
                        )}
                        {row.topic && (
                          <Badge
                            variant={outcomeBadge(row.topic, TOPIC_ATTENTION.has(row.topic))}
                            className="mt-1 block w-fit"
                          >
                            {t(`topic.${row.topic}`, { applied })}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        )}
      </Show>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirm-title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirm-description')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              {t('cancel')}
            </Button>
            <Button loading={running === 'apply'} onClick={() => run(true)}>
              {t('apply')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
