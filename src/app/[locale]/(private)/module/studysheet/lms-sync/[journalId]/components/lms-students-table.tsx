'use client';

import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  LmsJournalStudent,
  LmsPreviewStudent,
  LmsProvider,
  LmsStudentLink,
  LmsStudentMatch,
} from '@/types/models/lms-sync';

const AUTO = 'auto';
const EXCLUDE = 'exclude';

const MATCH_VARIANT: Record<LmsStudentMatch, 'success' | 'blue' | 'orange' | 'error' | 'neutral' | 'yellow'> = {
  Email: 'success',
  Manual: 'blue',
  Ambiguous: 'orange',
  NotFound: 'error',
  Excluded: 'neutral',
  Name: 'yellow',
};

interface Props {
  provider: LmsProvider;
  students: LmsPreviewStudent[];
  journalStudents: LmsJournalStudent[];
  links: LmsStudentLink[];
  onChange: (lmsStudentId: string, personalityId: number | null | undefined) => void;
}

/** `undefined` in onChange drops the teacher's link, so the student is matched by email again. */
export const LmsStudentsTable = ({ provider, students, journalStudents, links, onChange }: Props) => {
  const t = useTranslations('private.lms-sync.students');
  const linkById = new Map(links.map((l) => [l.lmsStudentId, l]));
  const nameById = new Map(journalStudents.map((js) => [js.personalityId, js.fullName]));

  const valueOf = (student: LmsPreviewStudent) => {
    const link = linkById.get(student.lmsStudentId);
    if (!link) {
      return AUTO;
    }
    return link.personalityId === null ? EXCLUDE : String(link.personalityId);
  };

  const select = (lmsStudentId: string, value: string) =>
    onChange(lmsStudentId, value === AUTO ? undefined : value === EXCLUDE ? null : Number(value));

  if (students.length === 0) {
    return (
      <Paragraph className="my-0 py-6 text-center text-sm text-muted-foreground">{t(`empty.${provider}`)}</Paragraph>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('lms-student')}</TableHead>
          <TableHead>{t('email')}</TableHead>
          <TableHead>{t('journal-student')}</TableHead>
          <TableHead>{null}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student) => (
          <TableRow key={student.lmsStudentId}>
            <TableCell>{student.fullName}</TableCell>
            <TableCell className="text-sm text-muted-foreground">{student.email ?? '—'}</TableCell>
            <TableCell>
              <Select value={valueOf(student)} onValueChange={(value) => select(student.lmsStudentId, value)}>
                <SelectTrigger
                  className="h-[36px] w-[280px]"
                  aria-label={`${t('journal-student')}: ${student.fullName}`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={AUTO}>{t('auto')}</SelectItem>
                    <SelectItem value={EXCLUDE}>{t('exclude')}</SelectItem>
                    {journalStudents.map((js) => (
                      <SelectItem key={js.personalityId} value={String(js.personalityId)}>
                        {js.fullName}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={MATCH_VARIANT[student.match]}>{t(`match.${student.match}`)}</Badge>
                {student.match === 'Name' && !linkById.has(student.lmsStudentId) && (
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => onChange(student.lmsStudentId, student.candidates[0])}
                  >
                    {t('confirm-name', { name: nameById.get(student.candidates[0]) ?? '' })}
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
