'use client';

import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { bindLmsCourse, getLmsCourses } from '@/actions/lms-sync.actions';
import { Heading4, Paragraph } from '@/components/typography';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Show } from '@/components/utils/show';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { LmsCourseInfo, LmsJournalState, LmsProvider } from '@/types/models/lms-sync';

import { useLmsErrorToast } from './use-lms-error-toast';

interface Props {
  state: LmsJournalState;
  onBound: (state: LmsJournalState) => void;
}

export const LmsCoursePicker = ({ state, onBound }: Props) => {
  const t = useTranslations('private.lms-sync');
  const { errorToast } = useServerErrorToast();
  const lmsErrorToast = useLmsErrorToast();

  const connected = state.providers.filter((p) => !p.connectionRequired).map((p) => p.provider);
  const [open, setOpen] = useState(!state.course);
  const [provider, setProvider] = useState<LmsProvider | undefined>(connected.length === 1 ? connected[0] : undefined);
  const [courses, setCourses] = useState<LmsCourseInfo[] | null>(null);
  const [courseId, setCourseId] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const nextCourse = courses?.find((c) => c.id === courseId);
  // Binding the course the journal already has keeps its settings and its column.
  const replaces = !!state.course && (state.course.provider !== provider || state.course.id !== courseId);

  const loadCourses = async (value: LmsProvider) => {
    setProvider(value);
    setCourses(null);
    setCourseId(undefined);
    setLoading(true);
    try {
      const result = await getLmsCourses(state.journalId, value);
      if (result.ok) {
        setCourses(result.data);
      } else {
        lmsErrorToast(result.error);
      }
    } catch {
      errorToast();
    }
    setLoading(false);
  };

  // With one platform connected there is nothing to pick: its courses are shown at once.
  useEffect(() => {
    if (open && connected.length === 1 && courses === null && !loading) {
      void loadCourses(connected[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const bind = async () => {
    if (!provider || !courseId) {
      return;
    }
    setLoading(true);
    try {
      const result = await bindLmsCourse(state.journalId, provider, courseId);
      if (result.ok) {
        setOpen(false);
        onBound(result.data);
      } else {
        lmsErrorToast(result.error);
      }
    } catch {
      errorToast();
    }
    setLoading(false);
  };

  return (
    <Card className="flex flex-col gap-4 rounded-3xl p-4 sm:p-6">
      <Heading4 className="my-0">{t('course.title')}</Heading4>
      {state.course ? (
        <div className="flex flex-wrap items-center gap-3">
          <Paragraph className="my-0 font-semibold">
            {state.course.name} · {t(`provider.${state.course.provider}`)}
          </Paragraph>
          <Show when={!!state.course.url}>
            <Button asChild size="small" variant="tertiary" icon={<ExternalLink />}>
              <a href={state.course.url ?? undefined} target="_blank" rel="noreferrer">
                {t('course.open')}
              </a>
            </Button>
          </Show>
          <Show when={!open}>
            <Button size="small" variant="secondary" onClick={() => setOpen(true)} disabled={!connected.length}>
              {t('course.change')}
            </Button>
          </Show>
        </div>
      ) : (
        <Paragraph className="my-0 text-muted-foreground">{t('course.none')}</Paragraph>
      )}

      <Show when={open && connected.length > 0}>
        <div className="flex flex-wrap items-end gap-3">
          <Select value={provider} onValueChange={(value) => loadCourses(value as LmsProvider)}>
            <SelectTrigger className="w-[200px]" aria-label={t('course.select-provider')}>
              <SelectValue placeholder={t('course.select-provider')} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {connected.map((p) => (
                  <SelectItem key={p} value={p}>
                    {t(`provider.${p}`)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={courseId} onValueChange={setCourseId} disabled={!courses?.length}>
            <SelectTrigger className="w-[360px] max-w-full" aria-label={t('course.select-course')}>
              <SelectValue placeholder={t('course.select-course')} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {courses?.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button
            size="small"
            loading={loading}
            disabled={!courseId}
            onClick={() => (replaces ? setConfirming(true) : bind())}
          >
            {t('course.bind')}
          </Button>
        </div>
        <Show when={courses?.length === 0}>
          <Paragraph className="my-0 text-sm text-muted-foreground">{t('course.no-courses')}</Paragraph>
        </Show>
      </Show>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('course.confirm-change.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('course.confirm-change.description', {
                current: state.course?.name ?? '',
                next: nextCourse?.name ?? '',
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="justify-end gap-2 sm:space-x-0">
            <AlertDialogCancel>{t('course.confirm-change.cancel')}</AlertDialogCancel>
            <Button
              type="button"
              onClick={() => {
                setConfirming(false);
                void bind();
              }}
            >
              {t('course.confirm-change.confirm')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};
