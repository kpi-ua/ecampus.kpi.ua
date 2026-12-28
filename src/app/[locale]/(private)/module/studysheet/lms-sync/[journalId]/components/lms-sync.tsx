'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { applyLmsSync, previewLmsSync } from '@/actions/lms-sync.actions';
import { Heading4, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import {
  LmsAssignmentSetting,
  LmsJournalState,
  LmsSyncError,
  LmsSyncPreview,
  LmsSyncSettings,
} from '@/types/models/lms-sync';

import { LmsAssignmentsTable } from './lms-assignments-table';
import { LmsConnections } from './lms-connections';
import { LmsCoursePicker } from './lms-course-picker';
import { LmsGradesTable } from './lms-grades-table';
import { LmsStudentsTable } from './lms-students-table';
import { useLmsErrorToast } from './use-lms-error-toast';

// After these the page has to be read again: the connection or the course changed under it.
const RELOAD_ERRORS: LmsSyncError[] = ['ConnectionRequired', 'CourseUnavailable', 'NotBound'];

export const LmsSync = ({ state: initialState }: { state: LmsJournalState }) => {
  const t = useTranslations('private.lms-sync');
  const router = useRouter();
  const { toast } = useToast();
  const { errorToast } = useServerErrorToast();
  const lmsErrorToast = useLmsErrorToast();

  const [state, setState] = useState(initialState);
  const [settings, setSettings] = useState<LmsSyncSettings>(initialState.settings);
  const [preview, setPreview] = useState<LmsSyncPreview | null>(null);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(false);
  // Binding the same course again leaves its id as it was, but the preview has to be read again.
  const [bindings, setBindings] = useState(0);

  // router.refresh() brings a new state from the server after a refused or revoked connection.
  useEffect(() => setState(initialState), [initialState]);

  const connected = state.course
    ? state.providers.some((p) => p.provider === state.course?.provider && !p.connectionRequired)
    : false;

  const onError = useCallback(
    (error: LmsSyncError) => {
      lmsErrorToast(error);
      if (RELOAD_ERRORS.includes(error)) {
        router.refresh();
      }
    },
    [lmsErrorToast, router],
  );

  const runPreview = useCallback(
    async (next?: LmsSyncSettings) => {
      setLoading(true);
      try {
        const result = await previewLmsSync(state.journalId, next);
        if (result.ok) {
          setPreview(result.data);
          setSettings({
            maxScore: result.data.maxScore,
            assignments: result.data.assignments.map((a) => ({
              assignmentId: a.id,
              included: a.included,
              weight: a.weight,
            })),
            studentLinks: next?.studentLinks ?? settings.studentLinks,
          });
          setDirty(false);
        } else {
          onError(result.error);
        }
      } catch {
        errorToast();
      }
      setLoading(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.journalId, onError],
  );

  useEffect(() => {
    if (connected) {
      void runPreview();
    } else {
      setPreview(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.course?.id, connected, bindings]);

  const edit = (change: Partial<LmsSyncSettings>) => {
    setSettings((current) => ({ ...current, ...change }));
    setDirty(true);
  };

  const editAssignment = (setting: LmsAssignmentSetting) =>
    edit({
      assignments: [...settings.assignments.filter((a) => a.assignmentId !== setting.assignmentId), setting],
    });

  const editLink = (lmsStudentId: string, personalityId: number | null | undefined) =>
    edit({
      studentLinks: [
        ...settings.studentLinks.filter((l) => l.lmsStudentId !== lmsStudentId),
        ...(personalityId === undefined ? [] : [{ lmsStudentId, personalityId }]),
      ],
    });

  const apply = async () => {
    if (!preview) {
      return;
    }
    setLoading(true);
    try {
      const result = await applyLmsSync(state.journalId, settings, preview.fingerprint);
      if (result.ok) {
        toast({
          title: t('applied.title'),
          description: t('applied.description', {
            written: result.data.written,
            kept: result.data.kept,
            cleared: result.data.cleared,
          }),
        });
        setState((current) => ({ ...current, lastSyncedAt: result.data.syncedAt }));
        await runPreview(settings);
      } else {
        onError(result.error);
        if (result.error === 'Stale') {
          await runPreview(settings);
        }
      }
    } catch {
      errorToast();
    }
    setLoading(false);
  };

  const toWrite = preview?.grades.filter((g) => ['New', 'Changed', 'Cleared'].includes(g.change)).length ?? 0;
  const journalStudents = preview
    ? [
        ...preview.grades.map((g) => ({ personalityId: g.personalityId, fullName: g.fullName })),
        ...preview.unmatchedJournalStudents,
      ].sort((a, b) => a.fullName.localeCompare(b.fullName))
    : [];

  return (
    <div className="flex flex-col gap-6">
      <Paragraph className="my-0">
        {t('journal')}: <b>{state.name || state.discipline}</b>
        {state.group && ` · ${t('group')}: ${state.group}`}
        {state.lastSyncedAt && ` · ${t('last-synced', { date: formatDate(state.lastSyncedAt) })}`}
      </Paragraph>

      <LmsConnections journalId={state.journalId} providers={state.providers} />

      <LmsCoursePicker
        key={state.course?.id ?? 'none'}
        state={state}
        onBound={(bound) => {
          setState(bound);
          setSettings(bound.settings);
          setPreview(null);
          setBindings((count) => count + 1);
        }}
      />

      {/* A preview that comes back replaces the settings: no edits while one is on its way. */}
      {preview && (
        <fieldset disabled={loading} className="m-0 flex min-w-0 flex-col gap-6 border-0 p-0">
          <Card className="flex flex-col gap-4 rounded-3xl p-4 sm:p-6">
            <Heading4 className="my-0">{t('settings.title')}</Heading4>
            <div className="flex flex-col gap-1">
              <label htmlFor="lms-max-score" className="text-sm font-semibold">
                {t('settings.max-score')}
              </label>
              <Input
                id="lms-max-score"
                size="small"
                type="number"
                min={0}
                max={1000}
                className="w-32"
                value={settings.maxScore ?? ''}
                onChange={(event) => edit({ maxScore: event.target.value === '' ? null : Number(event.target.value) })}
              />
              <Paragraph className="my-0 text-sm text-muted-foreground">{t('settings.max-score-hint')}</Paragraph>
            </div>
            <LmsAssignmentsTable
              provider={preview.course.provider}
              assignments={preview.assignments}
              settings={settings.assignments}
              onChange={editAssignment}
            />
          </Card>

          <Card className="flex flex-col gap-4 rounded-3xl p-4 sm:p-6">
            <Heading4 className="my-0">{t('students.title')}</Heading4>
            <LmsStudentsTable
              provider={preview.course.provider}
              students={preview.students}
              journalStudents={journalStudents}
              links={settings.studentLinks}
              onChange={editLink}
            />
            <Show when={preview.students.length > 0 && preview.unmatchedJournalStudents.length > 0}>
              <Paragraph className="my-0 text-sm text-muted-foreground">
                {t('students.unmatched', {
                  names: preview.unmatchedJournalStudents.map((s) => s.fullName).join(', '),
                })}
              </Paragraph>
            </Show>
          </Card>

          <Card className="flex flex-col gap-4 rounded-3xl p-4 sm:p-6">
            <Heading4 className="my-0">{t('grades.title')}</Heading4>
            <LmsGradesTable grades={preview.grades} />
            <Show when={dirty}>
              <Paragraph className="my-0 text-sm text-other-orange">{t('settings.dirty')}</Paragraph>
            </Show>
            <Show when={!dirty && toWrite === 0}>
              <Paragraph className="my-0 text-sm text-muted-foreground">{t('grades.nothing-to-write')}</Paragraph>
            </Show>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" loading={loading && dirty} onClick={() => runPreview(settings)}>
                {t('settings.recalculate')}
              </Button>
              <Button loading={loading && !dirty} disabled={dirty || toWrite === 0} onClick={apply}>
                {t('grades.apply', { count: toWrite })}
              </Button>
            </div>
          </Card>
        </fieldset>
      )}
    </div>
  );
};
