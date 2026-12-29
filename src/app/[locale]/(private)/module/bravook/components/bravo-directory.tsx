'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { getBravoDirectory } from '@/actions/bravo-vk.actions';
import { LoadingScreen } from '@/components/loading-screen';
import { Heading3, Paragraph } from '@/components/typography';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TableEmptyRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';

import { getFacultyDepartmentsPath, getDivisionStaffPath } from '../constants';

interface Props {
  facultyId?: number;
}

export const BravoDirectory = ({ facultyId }: Props) => {
  const t = useTranslations('private.bravo-vk');
  const [filter, setFilter] = useState('');
  const { data, isPending } = useQuery({
    queryKey: ['bravook', 'directory', facultyId],
    queryFn: () => getBravoDirectory(facultyId),
    retry: false,
  });
  if (isPending) {
    return <LoadingScreen className="h-24" />;
  }
  if (!data) {
    return <Paragraph role="alert">{t('unavailable')}</Paragraph>;
  }
  const query = filter.trim().toLowerCase();
  const units = data.filter(({ divisionId, abbreviation, dcSubdivisionId, divisionName }) =>
    [divisionId, abbreviation, dcSubdivisionId, divisionName].some((value) =>
      value?.toString().toLowerCase().includes(query),
    ),
  );
  return (
    <>
      <Heading3 className="text-center">{t('directoryTitle')}</Heading3>
      <Input
        aria-label={t('search')}
        placeholder={t('search')}
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>divisionId</TableHead>
            <TableHead>Abbreviation</TableHead>
            <TableHead>DcSubdivisionId</TableHead>
            <TableHead>divisionName</TableHead>
            <TableHead>{t('goTo')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {units.map(({ divisionId, abbreviation, dcSubdivisionId, divisionName }) => (
            <TableRow key={`${dcSubdivisionId}-${divisionId}`}>
              <TableCell>{divisionId}</TableCell>
              <TableCell>{abbreviation}</TableCell>
              <TableCell>{dcSubdivisionId}</TableCell>
              <TableCell className="whitespace-normal">{divisionName}</TableCell>
              <TableCell>
                <Link
                  prefetch={false}
                  className="text-basic-blue underline underline-offset-2"
                  href={facultyId ? getDivisionStaffPath(divisionId) : getFacultyDepartmentsPath(dcSubdivisionId)}
                >
                  {t('goTo')}
                </Link>
              </TableCell>
            </TableRow>
          ))}
          {!units.length && <TableEmptyRow colSpan={5}>{t('emptyDictionary')}</TableEmptyRow>}
        </TableBody>
      </Table>
    </>
  );
};
