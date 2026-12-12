import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getThesisCampaigns, getThesisCampaignStudents } from '@/actions/thesis.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading2, Heading4 } from '@/components/typography';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Show } from '@/components/utils/show';

import { StudentsTable } from '../components/students-table';
import { THESIS_LECTURER_PATH } from '../constants';
import { academicYearLabel } from '../utils/academic-year';

const INTL_NAMESPACE = 'private.thesislecturer';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('students.title') };
}

export default async function ThesisCampaignStudentsPage({ params }: PageProps) {
  const t = await getTranslations(INTL_NAMESPACE);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) {
    notFound();
  }

  const [campaigns, result] = await Promise.all([getThesisCampaigns(), getThesisCampaignStudents(id)]);
  const campaign = campaigns.find((item) => item.id === id);
  if (!campaign || !result) {
    notFound();
  }

  return (
    <SubLayout pageTitle={t('students.title')} breadcrumbs={[[THESIS_LECTURER_PATH, t('title')]]}>
      <div className="col-span-12 flex flex-col gap-6">
        <div className="max-w-2xl">
          <Heading2>{t('students.title')}</Heading2>
          <Description>
            {t('students.subtitle', {
              department: campaign.departmentName,
              year: academicYearLabel(campaign.studyYear),
              level: t(`level.${campaign.level}`),
            })}
          </Description>
        </div>
        <Show
          when={result.studyPlanAvailable}
          fallback={
            <Alert variant="destructive">
              <AlertDescription>{t('students.unavailable')}</AlertDescription>
            </Alert>
          }
        >
          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <Heading4 className="mt-0 mb-4">{t('students.matched', { count: result.students.length })}</Heading4>
            <StudentsTable students={result.students} empty={t('students.empty')} />
          </div>
          <Show when={result.unmatched.length > 0}>
            <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
              <Heading4 className="mt-0 mb-2">
                {t('students.unmatched-title', { count: result.unmatched.length })}
              </Heading4>
              <Description className="mb-4">{t('students.unmatched-description')}</Description>
              <StudentsTable students={result.unmatched} empty="" />
            </div>
          </Show>
        </Show>
      </div>
    </SubLayout>
  );
}
