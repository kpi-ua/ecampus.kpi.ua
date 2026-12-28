import { useTranslations } from 'next-intl';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { ThesisCampaign, ThesisWorkSummary } from '@/types/models/thesis';

import { DefenceCell, ProgressCell, StudentCell, SupervisorCell, TopicCell } from './work-cells';

interface Props {
  campaign: ThesisCampaign;
  works: ThesisWorkSummary[];
  withSupervisor?: boolean;
}

/** The works of a supervisor's or a curator's students, to view. */
export const WorkSummaryTable = ({ campaign, works, withSupervisor = false }: Props) => {
  const t = useTranslations('private.thesislecturer.works');

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>{t('student')}</TableHead>
          <Show when={withSupervisor}>
            <TableHead>{t('supervisor')}</TableHead>
          </Show>
          <TableHead>{t('topic')}</TableHead>
          <TableHead>{t('items')}</TableHead>
          <TableHead>{t('defence')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {works.map((work, index) => (
          <TableRow key={work.studentId}>
            <TableCell>{index + 1}</TableCell>
            <StudentCell campaignId={campaign.id} work={work} />
            <Show when={withSupervisor}>
              <SupervisorCell work={work} />
            </Show>
            <TopicCell work={work} />
            <ProgressCell work={work} itemCount={campaign.items.length} />
            <DefenceCell work={work} />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
