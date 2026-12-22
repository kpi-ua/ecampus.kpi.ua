'use client';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useRef, useState, useEffect, type ReactNode } from 'react';

import { setDeansOfficeAttestationSemester } from '@/actions/deans-office.actions';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Table, TableBody, TableHead, TableHeader, TableCell, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { type DeansOfficeDiscipline } from '@/types/models/deans-office';

import { OfficeEmptyRow } from '../../components/office-empty-row';
import { OfficeError } from '../../components/office-error';
import { INTL_NAMESPACE } from '../../constants';
import { AttestationSemesterSelect } from './attestation-semester-select';
import { PendingNavigation } from './pending-navigation';
interface Props {
  rows: DeansOfficeDiscipline[];
  missing: boolean;
  ready: boolean;
  department?: string;
  children: ReactNode;
}
export function DisciplineEditor({ rows, missing, ready, department, children }: Props) {
  const t = useTranslations(INTL_NAMESPACE);
  const query = useSearchParams().toString();
  const path = '/module/deans-office/disciplines';
  const [changes, setChanges] = useState<Record<number, number | null>>({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const count = Object.keys(changes).length;
  const [pending, setPending] = useState<(() => void) | null>(null);
  const leaving = useRef(false);
  const handleNavigate = (navigate: () => void) => {
    if (!count) {
      navigate();
    } else if (!saving) {
      setPending(() => navigate);
    }
  };
  useEffect(() => {
    if (!count) {
      return;
    }
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!leaving.current) {
        event.preventDefault();
      }
    };
    const handleLinkClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (
        !link ||
        link.target === '_blank' ||
        link.hasAttribute('download') ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        leaving.current ||
        event.defaultPrevented ||
        link.href === window.location.href
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (!saving) {
        setPending(() => () => link.click());
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleLinkClick, true);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleLinkClick, true);
    };
  }, [count, saving]);
  const handleUpdate = (row: DeansOfficeDiscipline, value: number | null) => {
    const next = { ...changes, [row.id]: value };
    if (value === row.attestationSemester) {
      delete next[row.id];
    }
    setChanges(next);
    setFailed(false);
  };
  const handleCancel = () => {
    setChanges({});
    setFailed(false);
  };
  const handleContinue = () => {
    setPending(null);
    leaving.current = true;
    try {
      pending?.();
    } finally {
      leaving.current = false;
    }
  };
  const handleDiscard = () => {
    handleCancel();
    handleContinue();
  };
  const handleDialogChange = (open: boolean) => {
    if (!open && !saving) {
      setPending(null);
    }
  };
  const handleSave = async () => {
    setSaving(true);
    setFailed(false);
    const remaining = { ...changes };
    try {
      for (const [id, value] of Object.entries(changes)) {
        await setDeansOfficeAttestationSemester(Number(id), value);
        delete remaining[Number(id)];
      }
    } catch {
      setPending(null);
      setFailed(true);
    } finally {
      setChanges(remaining);
      setSaving(false);
    }
    if (pending && !Object.keys(remaining).length) {
      handleContinue();
    }
  };
  return (
    <>
      <PendingNavigation.Provider value={handleNavigate}>{children}</PendingNavigation.Provider>
      {failed && <OfficeError message={t('saveError', { count })} onRetry={handleSave} />}
      <Dialog open={!!pending} onOpenChange={handleDialogChange}>
        <DialogContent overlayClassName="bg-black/8" className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{t('leave')}</DialogTitle>
            <DialogDescription className="text-neutral-700">{t('leaveHint', { count })}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-3">
            <Button disabled={saving} variant="secondary" onClick={handleDiscard}>
              {t('discard')}
            </Button>
            <Button loading={saving} onClick={handleSave}>
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={missing ? 'missing' : 'all'} activationMode="manual">
          <TabsList size="small">
            <TabsTrigger value="all" asChild>
              <Link href={path + '?' + query}>{t('disciplineSettings')}</Link>
            </TabsTrigger>
            <TabsTrigger value="missing" asChild>
              <Link href={path + '/missing?' + query}>{t('missing')}</Link>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {count > 0 && <span>{t('changed', { count })}</span>}
          <Button size="small" variant="secondary" disabled={!count || saving} onClick={handleCancel}>
            {t('cancel')}
          </Button>
          <Button size="small" loading={saving} disabled={!count} onClick={handleSave}>
            {t('save')}
          </Button>
        </div>
      </div>

      <Table className="[&_td]:py-2 [&_th]:h-10">
        <TableHeader>
          <TableRow>
            {(['discipline', 'department', 'lecturers', 'groupList', 'attestationSemester'] as const).map((label) => (
              <TableHead key={label}>{t(label)}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {!rows.length && (
            <OfficeEmptyRow
              colSpan={5}
              title={t(ready ? 'noRows' : 'chooseFilters')}
              description={t(ready ? 'noRowsHint' : 'filterHint')}
            />
          )}
          {rows.map((row) => {
            const dirty = row.id in changes;
            return (
              <TableRow key={row.id} className={dirty ? 'bg-brand-00' : undefined}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{department}</TableCell>
                <TableCell>{row.lecturers.join(', ') || EMPTY_VALUE}</TableCell>
                <TableCell>{row.groupNames.join(', ') || EMPTY_VALUE}</TableCell>
                <TableCell className="w-56 min-w-52">
                  <AttestationSemesterSelect
                    disabled={saving}
                    semester={dirty ? changes[row.id] : row.attestationSemester}
                    onChange={(value) => handleUpdate(row, value)}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {count > 0 && (
        <span className="flex items-center gap-2 text-sm">
          <span className="size-4 rounded border bg-brand-00" />
          {t('unsaved')}
        </span>
      )}
    </>
  );
}
