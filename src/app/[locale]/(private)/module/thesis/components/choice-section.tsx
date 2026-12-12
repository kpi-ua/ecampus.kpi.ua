'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { cancelThesisApplication } from '@/actions/thesis.actions';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisChoiceSupervisor, ThesisChoiceView } from '@/types/models/thesis';

import { ApplyDialog } from './apply-dialog';

interface Props {
  choice: ThesisChoiceView;
}

/** «Вибір керівника» (FR-16): the window's dates, the student's own application and the supervisors to choose from. */
export const ChoiceSection = ({ choice }: Props) => {
  const t = useTranslations('private.thesis.choice');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [applyingTo, setApplyingTo] = useState<ThesisChoiceSupervisor | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const { campaign, application, declined } = choice;

  const cancel = async () => {
    setCancelling(true);
    try {
      const result = await cancelThesisApplication();
      if (result.ok) {
        toast({ title: t('cancelled') });
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
      <Description className="mt-0 mb-4">
        {t(`state.${choice.state}`, {
          start: formatDate(campaign?.choiceDateStart),
          end: formatDate(campaign?.choiceDateEnd),
        })}
      </Description>

      {declined && (
        <Alert className="mb-4">
          <AlertDescription>
            {t('declined', {
              name: declined.supervisorName,
              date: formatDate(declined.declinedAt),
              comment: declined.comment,
            })}
          </AlertDescription>
        </Alert>
      )}

      {application && (
        <div className="flex flex-col gap-3">
          <Paragraph className="my-0">
            {t('application', { name: application.supervisorName, date: formatDate(application.appliedAt) })}
          </Paragraph>
          {application.message && (
            <Paragraph className="my-0 text-sm text-neutral-600">
              {t('your-message', { message: application.message })}
            </Paragraph>
          )}
          <div>
            <Button variant="secondary" size="small" loading={cancelling} onClick={cancel}>
              {t('cancel')}
            </Button>
          </div>
        </div>
      )}

      {choice.state === 'Open' &&
        (choice.supervisors.length === 0 ? (
          <Paragraph className="my-0 text-sm text-neutral-600">{t('no-supervisors')}</Paragraph>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('supervisor')}</TableHead>
                <TableHead>{t('position')}</TableHead>
                <TableHead>{t('free')}</TableHead>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {choice.supervisors.map((supervisor) => (
                <TableRow key={supervisor.userAccountId}>
                  <TableCell>{supervisor.fullName}</TableCell>
                  <TableCell className="max-w-md whitespace-normal">
                    {[supervisor.position, supervisor.degree, supervisor.title].filter(Boolean).join(', ') || '—'}
                  </TableCell>
                  <TableCell>{supervisor.free}</TableCell>
                  <TableCell className="text-right">
                    {supervisor.free > 0 ? (
                      <Button size="small" onClick={() => setApplyingTo(supervisor)}>
                        {t('apply')}
                      </Button>
                    ) : (
                      <span className="text-sm text-neutral-600">{t('no-place')}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ))}

      <ApplyDialog supervisor={applyingTo} onClose={() => setApplyingTo(null)} />
    </div>
  );
};
