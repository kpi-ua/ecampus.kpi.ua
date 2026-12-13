'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { removeThesisSupervisor, setThesisDefaultQuota, setThesisQuota } from '@/actions/thesis.actions';
import { Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { useToast } from '@/hooks/use-toast';
import { ThesisDepartmentStaff, ThesisSupervisor } from '@/types/models/thesis';

import { useThesisAction } from '../hooks';

interface Props {
  campaignId: number;
  defaultQuota: number | null;
  supervisors: ThesisSupervisor[];
  /** `null` for a user who only views the campaign. */
  staff: ThesisDepartmentStaff | null;
}

/** A plan of places typed in a field: a whole number of 0 or more, or nothing. */
const parsePlan = (value: string): number | null | undefined => {
  if (value.trim() === '') {
    return null;
  }
  const plan = Number(value);
  return Number.isInteger(plan) && plan >= 0 ? plan : undefined;
};

export const SupervisorsPanel = ({ campaignId, defaultQuota, supervisors, staff }: Props) => {
  const t = useTranslations('private.thesislecturer.distribution');
  const { toast } = useToast();
  const { run, pendingKey } = useThesisAction();
  const canManage = staff !== null;

  const [defaultPlan, setDefaultPlan] = useState(defaultQuota === null ? '' : String(defaultQuota));
  const [newSupervisorId, setNewSupervisorId] = useState('');
  const [newPlan, setNewPlan] = useState(defaultQuota === null ? '' : String(defaultQuota));
  const [plans, setPlans] = useState<Record<number, string>>({});

  const invalidPlan = () => toast({ title: t('invalid-plan'), variant: 'destructive' });

  const saveDefaultPlan = async () => {
    const plan = parsePlan(defaultPlan);
    if (plan === undefined) {
      invalidPlan();
      return;
    }
    await run(() => setThesisDefaultQuota(campaignId, plan), { key: 'default', success: t('default-saved') });
  };

  const addSupervisor = async () => {
    const plan = parsePlan(newPlan);
    if (plan === undefined || !newSupervisorId) {
      invalidPlan();
      return;
    }
    if (
      await run(() => setThesisQuota(campaignId, Number(newSupervisorId), plan), { key: 'add', success: t('added') })
    ) {
      setNewSupervisorId('');
    }
  };

  const savePlan = async (supervisor: ThesisSupervisor) => {
    const plan = parsePlan(plans[supervisor.userAccountId] ?? String(supervisor.quota));
    if (plan === undefined || plan === null) {
      invalidPlan();
      return;
    }
    await run(() => setThesisQuota(campaignId, supervisor.userAccountId, plan), {
      key: `plan-${supervisor.userAccountId}`,
      success: t('saved'),
    });
  };

  const candidates = staff?.members.filter(
    (member) => !supervisors.some((supervisor) => supervisor.userAccountId === member.userAccountId),
  );
  const total = supervisors.reduce(
    (sum, supervisor) => ({
      quota: sum.quota + supervisor.quota,
      assigned: sum.assigned + supervisor.assigned,
      free: sum.free + supervisor.free,
    }),
    { quota: 0, assigned: 0, free: 0 },
  );

  return (
    <div className="flex flex-col gap-6">
      <Show when={canManage}>
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-1">
            <Label htmlFor="thesis-default-plan">{t('default-plan')}</Label>
            <Input
              id="thesis-default-plan"
              size="small"
              type="number"
              min={0}
              value={defaultPlan}
              onChange={(event) => setDefaultPlan(event.target.value)}
            />
            <Paragraph className="my-0 text-xs text-neutral-600">{t('default-plan-hint')}</Paragraph>
          </div>
          <Button size="small" variant="secondary" loading={pendingKey === 'default'} onClick={saveDefaultPlan}>
            {t('save')}
          </Button>
        </div>
        <div>
          <Heading4 className="mt-0 mb-2">{t('add-title')}</Heading4>
          <Show
            when={!!staff}
            fallback={<Paragraph className="my-0 text-sm text-status-danger-300">{t('staff-unavailable')}</Paragraph>}
          >
            <div className="grid items-end gap-4 md:grid-cols-[2fr_1fr_auto]">
              <div className="flex flex-col gap-1">
                <Label>{t('employee')}</Label>
                <Select value={newSupervisorId} onValueChange={setNewSupervisorId}>
                  <SelectTrigger variant="small" className="w-full">
                    <SelectValue placeholder={t('employee-placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {candidates?.map((member) => (
                      <SelectItem key={member.userAccountId} value={String(member.userAccountId)}>
                        {member.position ? `${member.fullName} (${member.position})` : member.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1">
                <Label htmlFor="thesis-new-plan">{t('plan')}</Label>
                <Input
                  id="thesis-new-plan"
                  size="small"
                  type="number"
                  min={0}
                  value={newPlan}
                  onChange={(event) => setNewPlan(event.target.value)}
                />
              </div>
              <Button size="small" loading={pendingKey === 'add'} disabled={!newSupervisorId} onClick={addSupervisor}>
                {t('add')}
              </Button>
            </div>
          </Show>
        </div>
      </Show>
      <Show
        when={supervisors.length > 0}
        fallback={<Paragraph className="my-0 py-8 text-center text-sm text-neutral-600">{t('empty')}</Paragraph>}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('supervisor')}</TableHead>
              <TableHead className="w-40">{t('plan')}</TableHead>
              <TableHead>{t('assigned')}</TableHead>
              <TableHead>{t('free')}</TableHead>
              <Show when={canManage}>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </Show>
            </TableRow>
          </TableHeader>
          <TableBody>
            {supervisors.map((supervisor) => (
              <TableRow key={supervisor.userAccountId}>
                <TableCell>{supervisor.fullName}</TableCell>
                <TableCell>
                  <Show when={canManage} fallback={supervisor.quota}>
                    <Input
                      size="small"
                      type="number"
                      min={0}
                      aria-label={t('plan')}
                      value={plans[supervisor.userAccountId] ?? String(supervisor.quota)}
                      onChange={(event) =>
                        setPlans((current) => ({ ...current, [supervisor.userAccountId]: event.target.value }))
                      }
                    />
                  </Show>
                </TableCell>
                <TableCell>{supervisor.assigned}</TableCell>
                <TableCell>{supervisor.free}</TableCell>
                <Show when={canManage}>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button
                      variant="secondary"
                      size="small"
                      loading={pendingKey === `plan-${supervisor.userAccountId}`}
                      onClick={() => savePlan(supervisor)}
                    >
                      {t('save')}
                    </Button>
                    <Show when={supervisor.assigned === 0}>
                      <Button
                        variant="tertiary"
                        size="small"
                        className="ml-2"
                        loading={pendingKey === `remove-${supervisor.userAccountId}`}
                        onClick={() =>
                          run(() => removeThesisSupervisor(campaignId, supervisor.userAccountId), {
                            key: `remove-${supervisor.userAccountId}`,
                            success: t('removed'),
                          })
                        }
                      >
                        {t('remove')}
                      </Button>
                    </Show>
                  </TableCell>
                </Show>
              </TableRow>
            ))}
            <TableRow>
              <TableCell className="font-semibold">{t('total')}</TableCell>
              <TableCell className="font-semibold">{total.quota}</TableCell>
              <TableCell className="font-semibold">{total.assigned}</TableCell>
              <TableCell className="font-semibold">{total.free}</TableCell>
              <Show when={canManage}>
                <TableCell />
              </Show>
            </TableRow>
          </TableBody>
        </Table>
      </Show>
    </div>
  );
};
