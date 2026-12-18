'use client';

import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LmsJournalStudent, LmsPreviewStudent, LmsStudentLink, LmsStudentMatch } from '@/types/models/lms-sync';

const AUTO = 'auto';
const EXCLUDE = 'exclude';

const MATCH_VARIANT: Record<LmsStudentMatch, 'success' | 'blue' | 'orange' | 'error' | 'neutral'> = {
  Email: 'success',
  Manual: 'blue',
  Ambiguous: 'orange',
  NotFound: 'error',
  Excluded: 'neutral',
};

interface Props {
  students: LmsPreviewStudent[];
  journalStudents: LmsJournalStudent[];
  links: LmsStudentLink[];
  onChange: (lmsStudentId: string, personalityId: number | null | undefined) => void;
}

/** `undefined` in onChange drops the teacher's link, so the student is matched by email again. */
export const LmsStudentsTable = ({ students, journalStudents, links, onChange }: Props) => {
  const t = useTranslations('private.lms-sync.students');
  const linkById = new Map(links.map((l) => [l.lmsStudentId, l]));

  const valueOf = (student: LmsPreviewStudent) => {
    const link = linkById.get(student.lmsStudentId);
    if (!link) {
      return AUTO;
    }
    return link.personalityId === null ? EXCLUDE : String(link.personalityId);
  };

  const select = (lmsStudentId: string, value: string) =>
    onChange(lmsStudentId, value === AUTO ? undefined : value === EXCLUDE ? null : Number(value));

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
              <Badge variant={MATCH_VARIANT[student.match]}>{t(`match.${student.match}`)}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
