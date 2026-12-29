'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { saveBravoChange } from '@/actions/bravo-vk.actions';
import { Heading3, Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { Link } from '@/i18n/routing';
import { EMPTY_VALUE } from '@/lib/constants/common';
import { formatDate } from '@/lib/utils';
import type { BravoChange, BravoReview } from '@/types/models/bravo-vk';

import { getDivisionPath } from '../constants';

interface Props {
  onSaved: () => Promise<unknown>;
  review: BravoReview;
}

export const BravoEmployee = ({ onSaved, review }: Props) => {
  const { person, campusId, account, conflict, candidates, jobs } = review;
  const t = useTranslations('private.bravo-vk');

  const { errorToast } = useServerErrorToast();
  const [pending, startTransition] = useTransition();
  const handleSave = (change: BravoChange) => {
    if (!window.confirm(t('confirm'))) {
      return;
    }
    startTransition(async () => {
      try {
        await saveBravoChange(person.id, change);
        await onSaved();
      } catch {
        errorToast();
      }
    });
  };
  return (
    <>
      <Heading3>
        {[person.lastName, person.firstName, person.middleName, person.oldName && `(${person.oldName})`]
          .filter(Boolean)
          .join(' ')}{' '}
        · {person.id}
      </Heading3>
      <div>
        {[formatDate(person.birthDate), person.sexName, person.degreeName, person.rankName].filter(Boolean).join(' · ')}
      </div>
      <div>
        {t('campusId')} {campusId ?? EMPTY_VALUE} · {t('account')} {account ?? EMPTY_VALUE}
      </div>
      {conflict && <Paragraph role="alert">{t('conflict')}</Paragraph>}
      {!campusId && candidates.length > 0 && (
        <>
          <Heading3>{t('candidates')}</Heading3>
          {candidates.map((c) => (
            <div
              key={`${c.id}-${c.userAccountId}-${c.subdivName}-${c.fullName}`}
              className="flex flex-wrap items-center gap-3"
            >
              {c.fullName} · {c.subdivName} · {t('campusId')} {c.id} · {t('account')} {c.userAccountId ?? EMPTY_VALUE}
              <Button disabled={pending} onClick={() => handleSave({ campusId: c.id })}>
                {t('link')}
              </Button>
            </div>
          ))}
        </>
      )}
      <Heading3>{t('jobs')}</Heading3>
      {!jobs.length ? (
        <Paragraph>{t('noJobs')}</Paragraph>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {(['document', 'division', 'position', 'category', 'end', 'existing', 'action'] as const).map((key) => (
                <TableHead key={key}>{t(key)}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map(({ work, existing, action, subdivision }, index) => (
              <TableRow key={index}>
                <TableCell>{work.document || EMPTY_VALUE}</TableCell>
                <TableCell>
                  {work.divisionId > 0 ? (
                    <Link
                      prefetch={false}
                      className="text-basic-blue underline underline-offset-2"
                      href={getDivisionPath(work.divisionId)}
                    >
                      {subdivision ?? t('divisionDetails', { id: work.divisionId })}
                    </Link>
                  ) : (
                    EMPTY_VALUE
                  )}
                </TableCell>
                <TableCell>
                  {work.dutiesName} {work.sectorName}
                </TableCell>
                <TableCell>{work.category}</TableCell>
                <TableCell>
                  {formatDate(work.endDate)} {work.contract}
                </TableCell>
                <TableCell>
                  {existing ? [existing.dutiesName, formatDate(existing.endDate)].join(' ') : EMPTY_VALUE}
                </TableCell>
                <TableCell>
                  {action === 'current' || action === 'blocked' ? (
                    t(action)
                  ) : (
                    <Button
                      disabled={pending || (!campusId && candidates.length > 0)}
                      onClick={() =>
                        handleSave({
                          campusId: campusId ?? person.id,
                          divisionId: work.divisionId,
                          document: work.document,
                          existingId: existing?.id,
                        })
                      }
                    >
                      {t(action)}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
};
