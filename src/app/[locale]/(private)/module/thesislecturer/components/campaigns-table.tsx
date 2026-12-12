'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { deleteThesisCampaign } from '@/actions/thesis.actions';
import { Paragraph } from '@/components/typography';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { useToast } from '@/hooks/use-toast';
import { Link } from '@/i18n/routing';
import { ThesisCampaign } from '@/types/models/thesis';

import { THESIS_LECTURER_PATH } from '../constants';
import { academicYearLabel } from '../utils/academic-year';

interface Props {
  campaigns: ThesisCampaign[];
  managedDepartmentIds: number[];
}

export const CampaignsTable = ({ campaigns, managedDepartmentIds }: Props) => {
  const t = useTranslations('private.thesislecturer');
  const { errorToast } = useServerErrorToast();
  const { toast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState<ThesisCampaign | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (campaigns.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('table.empty')}</Paragraph>;
  }

  const canDelete = (campaign: ThesisCampaign) =>
    campaign.state === 'Active' && managedDepartmentIds.includes(campaign.departmentId);

  const handleDeleteOpenChange = (open: boolean) => {
    if (!open && !deleting) {
      setDeleteTarget(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return;
    }
    setDeleting(true);
    try {
      const result = await deleteThesisCampaign(deleteTarget.id);
      toast(result.ok ? { title: t('table.deleted') } : { title: t(`errors.${result.code}`), variant: 'destructive' });
      setDeleteTarget(null);
    } catch {
      errorToast();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('table.year')}</TableHead>
            <TableHead>{t('table.department')}</TableHead>
            <TableHead>{t('table.level')}</TableHead>
            <TableHead>{t('table.state')}</TableHead>
            <TableHead className="text-right">{t('table.actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <TableRow key={campaign.id}>
              <TableCell>{academicYearLabel(campaign.studyYear)}</TableCell>
              <TableCell>{campaign.departmentName}</TableCell>
              <TableCell>{t(`level.${campaign.level}`)}</TableCell>
              <TableCell>
                <Badge variant={campaign.state === 'Active' ? 'success' : 'neutral'}>
                  {t(`state.${campaign.state}`)}
                </Badge>
              </TableCell>
              <TableCell className="text-right whitespace-nowrap">
                <Button variant="secondary" size="small" asChild>
                  <Link href={`${THESIS_LECTURER_PATH}/${campaign.id}`}>{t('table.students')}</Link>
                </Button>
                {canDelete(campaign) && (
                  <Button variant="tertiary" size="small" className="ml-2" onClick={() => setDeleteTarget(campaign)}>
                    {t('table.delete')}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <AlertDialog open={!!deleteTarget} onOpenChange={handleDeleteOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteTarget &&
                t('table.delete-title', {
                  year: academicYearLabel(deleteTarget.studyYear),
                  level: t(`level.${deleteTarget.level}`),
                })}
            </AlertDialogTitle>
            <AlertDialogDescription>{t('table.delete-description')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="justify-end gap-2 sm:space-x-0">
            <Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              {t('table.cancel')}
            </Button>
            <Button
              className="bg-status-danger-300 hover:bg-status-danger-300"
              loading={deleting}
              onClick={handleDeleteConfirm}
            >
              {t('table.confirm-delete')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
