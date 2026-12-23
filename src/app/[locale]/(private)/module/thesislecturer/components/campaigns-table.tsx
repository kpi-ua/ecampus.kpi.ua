'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { deleteThesisCampaign } from '@/actions/thesis.actions';
import { useThesisAction } from '@/components/thesis/hooks';
import { formatAcademicYear } from '@/components/thesis/utils/academic-year';
import { getCampaignDescriptionValues } from '@/components/thesis/utils/get-campaign-description-values';
import { Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link } from '@/i18n/routing';
import { ThesisCampaign } from '@/types/models/thesis';

import { THESIS_LECTURER_PATH } from '../constants';
import { ConfirmDialog } from './confirm-dialog';

interface Props {
  campaigns: ThesisCampaign[];
  managedDepartmentIds: number[];
}

export const CampaignsTable = ({ campaigns, managedDepartmentIds }: Props) => {
  const t = useTranslations('private.thesislecturer');
  const { runAction, pending } = useThesisAction();
  const [deleteTarget, setDeleteTarget] = useState<ThesisCampaign | null>(null);

  if (campaigns.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-neutral-600">{t('table.empty')}</Paragraph>;
  }

  const canDelete = (campaign: ThesisCampaign) =>
    campaign.state === 'Active' && managedDepartmentIds.includes(campaign.departmentId);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return;
    }
    await runAction(() => deleteThesisCampaign(deleteTarget.id), { success: t('table.deleted') });
    setDeleteTarget(null);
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
              <TableCell>{formatAcademicYear(campaign.studyYear)}</TableCell>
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
      <ConfirmDialog
        open={!!deleteTarget}
        title={
          deleteTarget &&
          t(
            'table.delete-title',
            getCampaignDescriptionValues(deleteTarget, (level) => t(`level.${level}`)),
          )
        }
        description={t('table.delete-description')}
        confirm={t('table.confirm-delete')}
        loading={pending}
        destructive
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
};
