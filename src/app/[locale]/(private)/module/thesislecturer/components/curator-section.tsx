import { useTranslations } from 'next-intl';

import { Description, Heading4, Paragraph } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { ThesisCuratorView } from '@/types/models/thesis';

import { TOPIC_BADGE } from '../constants';
import { academicYearLabel } from '../utils/academic-year';
import { AdmissionBadge } from './admission-badge';
import { DefenceSummary } from './defence-summary';
import { StudentLink } from './student-link';

interface Props {
  view: ThesisCuratorView;
}

/** «Мої групи» (FR-24): the thesis students of the groups the user curates; view only. */
export const CuratorSection = ({ view }: Props) => {
  const t = useTranslations('private.thesislecturer.curator');
  const tWorks = useTranslations('private.thesislecturer.works');
  const tLevel = useTranslations('private.thesislecturer.level');
  const tTopic = useTranslations('private.thesislecturer.topics.state-name');

  return (
    <>
      <Show when={!view.studyPlanAvailable}>
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{t('unavailable')}</AlertDescription>
        </Alert>
      </Show>
      {view.campaigns.length === 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
        </div>
      )}
      {view.campaigns.map(({ campaign, works }) => (
        <div key={campaign.id} className="mb-6 rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
          <Description className="mt-0 mb-4">
            {t('subtitle', {
              department: campaign.departmentName,
              year: academicYearLabel(campaign.studyYear),
              level: tLevel(campaign.level),
              count: works.length,
            })}
          </Description>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>{tWorks('student')}</TableHead>
                <TableHead>{tWorks('supervisor')}</TableHead>
                <TableHead>{tWorks('topic')}</TableHead>
                <TableHead>{tWorks('items')}</TableHead>
                <TableHead>{tWorks('defence')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {works.map((work, index) => (
                <TableRow key={work.studentId}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    <StudentLink campaignId={campaign.id} work={work} />
                    <Description className="my-0 text-xs">{work.groupName}</Description>
                  </TableCell>
                  <TableCell>{work.assignmentState === 'Assigned' ? work.supervisorName : '—'}</TableCell>
                  <TableCell className="max-w-md whitespace-normal">
                    {work.topic.uk ?? '—'}
                    <Badge variant={TOPIC_BADGE[work.topic.state]} className="mt-1 block w-fit">
                      {tTopic(work.topic.state)}
                    </Badge>
                  </TableCell>
                  <TableCell>{tWorks('items-done', { done: work.itemsDone, total: campaign.items.length })}</TableCell>
                  <TableCell>
                    <AdmissionBadge admission={work.admission} />
                    <DefenceSummary defence={work.defence} className="my-1 text-xs text-neutral-600" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ))}
    </>
  );
};
