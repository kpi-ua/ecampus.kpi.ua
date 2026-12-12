import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getThesisCard, getThesisDepartments, getThesisSupervisors } from '@/actions/thesis.actions';
import { WorkCard } from '@/app/[locale]/(private)/module/thesislecturer/components/work-card';
import { THESIS_LECTURER_PATH } from '@/app/[locale]/(private)/module/thesislecturer/constants';
import { academicYearLabel } from '@/app/[locale]/(private)/module/thesislecturer/utils/academic-year';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading2 } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Show } from '@/components/utils/show';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string; studentId: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('card.title') };
}

export default async function ThesisWorkCardPage({ params }: PageProps) {
  const t = await getTranslations(INTL_NAMESPACE);
  const { id, studentId } = await params;
  const campaignId = Number(id);
  const student = Number(studentId);
  if (!Number.isInteger(campaignId) || !Number.isInteger(student)) {
    notFound();
  }

  const [card, departments] = await Promise.all([getThesisCard(campaignId, student), getThesisDepartments()]);
  if (!card) {
    notFound();
  }

  const supervisors = card.access.canManage ? await getThesisSupervisors(campaignId) : null;
  const { campaign, work } = card;
  // A supervisor or curator reaches the card from the module's page: the department's list is not theirs.
  const departmentStaff = departments.some((department) => department.id === campaign.departmentId);

  return (
    <SubLayout
      pageTitle={work.fullName}
      breadcrumbs={[
        [THESIS_LECTURER_PATH, t('title')],
        ...(departmentStaff ? [[`${THESIS_LECTURER_PATH}/${campaignId}`, t('works.title')] as [string, string]] : []),
      ]}
    >
      <div className="col-span-12 flex flex-col gap-6">
        <div className="max-w-2xl">
          <Heading2>{work.fullName}</Heading2>
          <Description>
            {t('card.subtitle', {
              group: work.groupName,
              department: campaign.departmentName,
              year: academicYearLabel(campaign.studyYear),
              level: t(`level.${campaign.level}`),
            })}
          </Description>
        </div>
        <Show when={campaign.state === 'Archived'}>
          <Alert>
            <AlertDescription>{t('errors.E4')}</AlertDescription>
          </Alert>
        </Show>
        <Show when={work.inStudyPlan === false}>
          <Alert variant="destructive">
            <AlertDescription>{t('card.not-in-plan')}</AlertDescription>
          </Alert>
        </Show>
        <WorkCard card={card} supervisors={supervisors ?? undefined} />
      </div>
    </SubLayout>
  );
}
