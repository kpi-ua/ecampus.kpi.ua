'use client';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { acceptThesisApplication, declineThesisApplication } from '@/actions/thesis.actions';
import { Description, Heading5, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { ThesisIncomingApplication } from '@/types/models/thesis';

import { CommentDialog } from './comment-dialog';

interface Props {
  campaignId: number;
  applications: ThesisIncomingApplication[];
  /** The supervisor's free places: an application is accepted only into one. */
  free: number;
}

/** The students' applications to the supervisor, above their list of students (FR-21). */
export const ApplicationsList = ({ campaignId, applications, free }: Props) => {
  const t = useTranslations('private.thesislecturer.applications');
  const tErrors = useTranslations('private.thesislecturer.errors');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [accepting, setAccepting] = useState<number | null>(null);
  const [declining, setDeclining] = useState<ThesisIncomingApplication | null>(null);

  const accept = async (application: ThesisIncomingApplication) => {
    setAccepting(application.studentId);
    try {
      const result = await acceptThesisApplication(campaignId, application.studentId);
      if (result.ok) {
        toast({ title: t('accepted', { student: application.fullName }) });
      } else {
        toast({ title: tErrors(result.code, { count: result.count ?? 0 }), variant: 'destructive' });
      }
    } catch {
      errorToast();
    } finally {
      setAccepting(null);
    }
  };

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
                {application.message ? <Paragraph className="my-0 text-sm">{application.message}</Paragraph> : '—'}
              </TableCell>
              <TableCell>
                {formatDate(application.appliedAt)}
                <Description className="my-0 text-xs">
                  {t('waiting', { days: dayjs().diff(dayjs(application.appliedAt), 'day') })}
                </Description>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    size="small"
                    disabled={free === 0 || accepting !== null}
                    loading={accepting === application.studentId}
                    onClick={() => accept(application)}
                  >
                    {t('accept')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="small"
                    disabled={accepting !== null}
                    onClick={() => setDeclining(application)}
                  >
                    {t('decline')}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <CommentDialog
        open={!!declining}
        title={t('decline-title')}
        description={declining ? t('decline-description', { student: declining.fullName }) : ''}
        submit={t('decline')}
        done={t('declined')}
        onSubmit={(comment) => declineThesisApplication(campaignId, declining!.studentId, comment)}
        onClose={() => setDeclining(null)}
      />
    </div>
  );
};
