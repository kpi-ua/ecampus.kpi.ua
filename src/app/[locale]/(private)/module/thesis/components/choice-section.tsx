'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { applyToThesisSupervisor, cancelThesisApplication } from '@/actions/thesis.actions';
import { CommentDialog } from '@/app/[locale]/(private)/module/thesislecturer/components/comment-dialog';
import { Panel } from '@/app/[locale]/(private)/module/thesislecturer/components/panel';
import { useThesisAction } from '@/app/[locale]/(private)/module/thesislecturer/hooks';
import { Description, Heading4, Paragraph } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisChoiceSupervisor, ThesisChoiceView } from '@/types/models/thesis';

interface Props {
  choice: ThesisChoiceView;
}

/** «Вибір керівника» (FR-16): the window's dates, the student's own application and the supervisors to choose from. */
export const ChoiceSection = ({ choice }: Props) => {
  const t = useTranslations('private.thesis.choice');
  const tApply = useTranslations('private.thesis.apply');
  const { run, pending: cancelling } = useThesisAction();
  const [applyingTo, setApplyingTo] = useState<ThesisChoiceSupervisor | null>(null);
  const { campaign, application, declined } = choice;

  const cancel = () => run(cancelThesisApplication, { success: t('cancelled') });

  return (
    <Panel>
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
                    {[supervisor.position, supervisor.degree, supervisor.title].filter(Boolean).join(', ') ||
                      EMPTY_VALUE}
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

      <CommentDialog
        open={!!applyingTo}
        title={tApply('title')}
        description={applyingTo ? tApply('description', { name: applyingTo.fullName }) : ''}
        label={tApply('message')}
        placeholder={tApply('placeholder')}
        rows={4}
        required={false}
        submit={tApply('submit')}
        done={tApply('done')}
        onSubmit={(message) => applyToThesisSupervisor(applyingTo!.userAccountId, message || null)}
        onClose={() => setApplyingTo(null)}
      />
    </Panel>
  );
};
