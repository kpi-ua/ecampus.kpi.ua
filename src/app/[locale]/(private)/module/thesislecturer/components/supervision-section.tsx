import { useTranslations } from 'next-intl';

import { Description, Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ThesisSupervisedCampaign } from '@/types/models/thesis';

import { academicYearLabel } from '../utils/academic-year';
import { AdmissionBadge } from './admission-badge';
import { ApplicationsList } from './applications-list';
import { DefenceSummary } from './defence-summary';
import { StudentLink } from './student-link';

interface Props {
  supervision: ThesisSupervisedCampaign[];
}

/** «Мої дипломники»: the user's students in each campaign where they supervise, with their plan of places. */
export const SupervisionSection = ({ supervision }: Props) => {
  const t = useTranslations('private.thesislecturer.supervision');
  const tLevel = useTranslations('private.thesislecturer.level');
  const tTopic = useTranslations('private.thesislecturer.topics.state-name');

  return (
    <>
      {supervision.map(({ campaign, quota, assigned, free, works, applications }) => (
        <div key={campaign.id} className="mb-6 rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <Heading4 className="mt-0 mb-1">{t('title')}</Heading4>
          <Description className="mt-0 mb-4">
            {t('subtitle', {
              department: campaign.departmentName,
              year: academicYearLabel(campaign.studyYear),
              level: tLevel(campaign.level),
              quota,
              assigned,
              free,
            })}
          </Description>
          {applications.length > 0 && (
            <ApplicationsList campaignId={campaign.id} applications={applications} free={free} />
          )}
          {works.length === 0 ? (
            <Paragraph className="my-0 text-sm text-neutral-600">{t('empty')}</Paragraph>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>{t('student')}</TableHead>
                  <TableHead>{t('group')}</TableHead>
                  <TableHead>{t('topic')}</TableHead>
                  <TableHead>{t('items')}</TableHead>
                  <TableHead>{t('defence')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {works.map((work, index) => (
                  <TableRow key={work.studentId}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      <StudentLink campaignId={campaign.id} work={work} />
                    </TableCell>
                    <TableCell>{work.groupName}</TableCell>
                    <TableCell className="max-w-md whitespace-normal">
                      {work.topic.uk ?? '—'}
                      <Badge variant="neutral" className="mt-1 block w-fit">
                        {tTopic(work.topic.state)}
                      </Badge>
                    </TableCell>
                    <TableCell>{t('items-done', { done: work.itemsDone, total: campaign.items.length })}</TableCell>
                    <TableCell>
                      <AdmissionBadge admission={work.admission} />
                      <DefenceSummary defence={work.defence} className="my-1 text-xs text-neutral-600" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      ))}
    </>
  );
};
