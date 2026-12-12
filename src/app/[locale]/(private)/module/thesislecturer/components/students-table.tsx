import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ThesisStudent } from '@/types/models/thesis';

interface Props {
  students: ThesisStudent[];
  empty: string;
}

export const StudentsTable = ({ students, empty }: Props) => {
  const t = useTranslations('private.thesislecturer.students');

  if (students.length === 0) {
    return <Paragraph className="my-0 py-8 text-center text-sm text-neutral-600">{empty}</Paragraph>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>{t('name')}</TableHead>
          <TableHead>{t('group')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student, index) => (
          <TableRow key={student.deanStudentId ?? `${student.groupName}-${student.fullName}-${index}`}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>{student.fullName}</TableCell>
            <TableCell>{student.groupName}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
