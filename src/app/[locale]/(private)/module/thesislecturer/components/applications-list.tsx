'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { acceptThesisApplication, declineThesisApplication } from '@/actions/thesis.actions';
import { CommentDialog } from '@/components/thesis/comment-dialog';
import { useThesisAction } from '@/components/thesis/hooks';
import { Description, Heading5, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import { ThesisIncomingApplication } from '@/types/models/thesis';

import { daysSince } from '../utils/days-since';

interface Props {
  campaignId: number;
  applications: ThesisIncomingApplication[];
  /** The supervisor's free places: an application is accepted only into one. */
  free: number;
}

/** The students' applications to the supervisor, above their list of students (FR-21). */
export const ApplicationsList = ({ campaignId, applications, free }: Props) => {
  const t = useTranslations('private.thesislecturer.applications');
  const { runAction, pending, isPending } = useThesisAction();
  const [declining, setDeclining] = useState<ThesisIncomingApplication | null>(null);

  const handleAccept = (application: ThesisIncomingApplication) =>
    runAction(() => acceptThesisApplication(campaignId, application.studentId), {
      key: String(application.studentId),
      success: t('accepted', { student: application.fullName }),
    });

  return (
    <div className="mb-6">
      <Heading5 className="mt-0 mb-1">{t('title', { count: applications.length })}</Heading5>
      <Description className="mt-0 mb-2">{free > 0 ? t('hint', { free }) : t('no-place')}</Description>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('student')}</TableHead>
            <TableHead>{t('message')}</TableHead>
            <TableHead>{t('applied')}</TableHead>
            <TableHead className="text-right">{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((application) => (
            <TableRow key={application.studentId}>
              <TableCell>
                {application.fullName}
                <Description className="my-0 text-xs">{application.groupName}</Description>
              </TableCell>
              <TableCell className="max-w-md whitespace-normal">
                {application.message ? (
                  <Paragraph className="my-0 text-sm">{application.message}</Paragraph>
                ) : (
                  EMPTY_VALUE
                )}
              </TableCell>
              <TableCell>
                {formatDate(application.appliedAt)}
                <Description className="my-0 text-xs">
                  {t('waiting', { days: daysSince(application.appliedAt) })}
                </Description>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    size="small"
                    disabled={free === 0 || pending}
                    loading={isPending(String(application.studentId))}
                    onClick={() => handleAccept(application)}
                  >
                    {t('accept')}
                  </Button>
                  <Button variant="secondary" size="small" disabled={pending} onClick={() => setDeclining(application)}>
                    {t('decline')}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {declining && (
        <CommentDialog
          title={t('decline-title')}
          description={t('decline-description', { student: declining.fullName })}
          submit={t('decline')}
          done={t('declined')}
          onSubmit={(comment) => declineThesisApplication(campaignId, declining.studentId, comment)}
          onClose={() => setDeclining(null)}
        />
      )}
    </div>
  );
};
