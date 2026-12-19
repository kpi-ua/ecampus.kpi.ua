import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { formatDate } from '@/lib/utils';
import { LmsJournalSummary } from '@/types/models/lms-sync';

import { LMS_SYNC_PATH } from '../constants';

interface Props {
  journals: LmsJournalSummary[];
}

export const LmsJournalsTable = ({ journals }: Props) => {
  const t = useTranslations('private.lms-sync');

  if (journals.length === 0) {
    return (
      <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('journals.empty')}</Paragraph>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('journals.discipline')}</TableHead>
          <TableHead>{t('group')}</TableHead>
          <TableHead>{t('course.title')}</TableHead>
          <TableHead>{t('journals.last-synced')}</TableHead>
          <TableHead>{null}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {journals.map((journal) => (
          <TableRow key={journal.journalId}>
            <TableCell>
              <div className="font-semibold">{journal.discipline}</div>
              {journal.name !== journal.discipline && (
                <div className="text-sm text-muted-foreground">{journal.name}</div>
              )}
            </TableCell>
            <TableCell>{journal.group ?? '—'}</TableCell>
            <TableCell>
              {journal.course ? (
                <div className="flex flex-col items-start gap-1">
                  <Badge variant="blue">{t(`provider.${journal.course.provider}`)}</Badge>
                  <span>{journal.course.name}</span>
                </div>
              ) : (
                <span className="text-muted-foreground">{t('journals.no-course')}</span>
              )}
            </TableCell>
            <TableCell>{journal.lastSyncedAt ? formatDate(journal.lastSyncedAt) : '—'}</TableCell>
            <TableCell className="text-right">
              <Button asChild variant="secondary" size="small">
                <Link href={`${LMS_SYNC_PATH}/${journal.journalId}`}>
                  {t(journal.course ? 'journals.open' : 'journals.set-up')}
                </Link>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
