'use client';

import { useTranslations } from 'next-intl';
import { omit, sum } from 'radash';
import { useState } from 'react';

import { removeThesisSupervisor, setThesisDefaultQuota, setThesisQuota } from '@/actions/thesis.actions';
import { useThesisAction } from '@/components/thesis/hooks';
import { Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { useToast } from '@/hooks/use-toast';
import { ThesisStaffMember, ThesisSupervisor } from '@/types/models/thesis';

interface Props {
  campaignId: number;
  defaultQuota: number | null;
  supervisors: ThesisSupervisor[];
  /** `null` for a user who only views the campaign. */
  staff: ThesisStaffMember[] | null;
}

/** The number of places typed in a field: null for an empty one, undefined unless it is a whole number of 0 or more. */
const parseQuota = (value: string): number | null | undefined => {
  if (value.trim() === '') {
    return null;
  }
  const quota = Number(value);
  return Number.isInteger(quota) && quota >= 0 ? quota : undefined;
};

export const SupervisorsPanel = ({ campaignId, defaultQuota, supervisors, staff }: Props) => {
  const t = useTranslations('private.thesislecturer.distribution');
  const { toast } = useToast();
  const { runAction, isPending } = useThesisAction();
  const canManage = staff !== null;

  const [defaultQuotaInput, setDefaultQuotaInput] = useState(defaultQuota === null ? '' : String(defaultQuota));
  const [newSupervisorId, setNewSupervisorId] = useState('');
  const [newQuotaInput, setNewQuotaInput] = useState(defaultQuota === null ? '' : String(defaultQuota));
  /** What is typed over the saved quotas, by supervisor. */
  const [quotaDrafts, setQuotaDrafts] = useState<Record<number, string>>({});

  const showInvalidQuotaToast = () => toast({ title: t('invalid-plan'), variant: 'destructive' });

  const removeDraft = (supervisorId: number) => setQuotaDrafts((current) => omit(current, [supervisorId]));

  const handleDefaultQuotaSave = async () => {
    const quota = parseQuota(defaultQuotaInput);
    if (quota === undefined) {
      showInvalidQuotaToast();
      return;
    }
    await runAction(() => setThesisDefaultQuota(campaignId, quota), { key: 'default', success: t('default-saved') });
  };

  const handleSupervisorAdd = async () => {
    const quota = parseQuota(newQuotaInput);
    if (quota === undefined || !newSupervisorId) {
      showInvalidQuotaToast();
      return;
    }
    const added = await runAction(() => setThesisQuota(campaignId, Number(newSupervisorId), quota), {
      key: 'add',
      success: t('added'),
    });
    if (added) {
      setNewSupervisorId('');
    }
  };

  const handleQuotaSave = async (supervisor: ThesisSupervisor) => {
    const quota = parseQuota(quotaDrafts[supervisor.userAccountId] ?? String(supervisor.quota));
    if (quota === undefined || quota === null) {
      showInvalidQuotaToast();
      return;
    }
    const saved = await runAction(() => setThesisQuota(campaignId, supervisor.userAccountId, quota), {
      key: `quota-${supervisor.userAccountId}`,
      success: t('saved'),
    });
    if (saved) {
      removeDraft(supervisor.userAccountId);
    }
  };

  const handleSupervisorRemove = async (supervisorId: number) => {
    const removed = await runAction(() => removeThesisSupervisor(campaignId, supervisorId), {
      key: `remove-${supervisorId}`,
      success: t('removed'),
    });
    if (removed) {
      removeDraft(supervisorId);
    }
  };

  const supervisorIds = new Set(supervisors.map((supervisor) => supervisor.userAccountId));
  const candidates = staff?.filter((member) => !supervisorIds.has(member.userAccountId));
  const total = {
    quota: sum(supervisors, (supervisor) => supervisor.quota),
    assigned: sum(supervisors, (supervisor) => supervisor.assigned),
    free: sum(supervisors, (supervisor) => supervisor.free),
  };

  return (
    <div className="flex flex-col gap-6">
      <Show when={canManage}>
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-1">
            <Label htmlFor="thesis-default-quota">{t('default-plan')}</Label>
            <Input
              id="thesis-default-quota"
              size="small"
              type="number"
              min={0}
              value={defaultQuotaInput}
              onChange={(event) => setDefaultQuotaInput(event.target.value)}
            />
            <Paragraph className="my-0 text-xs text-neutral-600">{t('default-plan-hint')}</Paragraph>
          </div>
          <Button size="small" variant="secondary" loading={isPending('default')} onClick={handleDefaultQuotaSave}>
            {t('save')}
          </Button>
        </div>
        <div>
          <Heading4 className="mt-0 mb-2">{t('add-title')}</Heading4>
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
              <Label htmlFor="thesis-new-quota">{t('plan')}</Label>
              <Input
                id="thesis-new-quota"
                size="small"
                type="number"
                min={0}
                value={newQuotaInput}
                onChange={(event) => setNewQuotaInput(event.target.value)}
              />
            </div>
            <Button size="small" loading={isPending('add')} disabled={!newSupervisorId} onClick={handleSupervisorAdd}>
              {t('add')}
            </Button>
          </div>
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
                      value={quotaDrafts[supervisor.userAccountId] ?? String(supervisor.quota)}
                      onChange={(event) =>
                        setQuotaDrafts((current) => ({ ...current, [supervisor.userAccountId]: event.target.value }))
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
                      loading={isPending(`quota-${supervisor.userAccountId}`)}
                      onClick={() => handleQuotaSave(supervisor)}
                    >
                      {t('save')}
                    </Button>
                    <Show when={supervisor.assigned === 0}>
                      <Button
                        variant="tertiary"
                        size="small"
                        className="ml-2"
                        loading={isPending(`remove-${supervisor.userAccountId}`)}
                        onClick={() => handleSupervisorRemove(supervisor.userAccountId)}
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
