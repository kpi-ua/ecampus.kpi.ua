import { getLocale, getTranslations } from 'next-intl/server';

import { getThesisStudentView } from '@/actions/thesis.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Description, Heading2, Heading4, Paragraph, UList } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { LocaleProps } from '@/types/locale-props';
import { ThesisCampaignItem, ThesisItemSection } from '@/types/models/thesis';

const INTL_NAMESPACE = 'private.thesis';
const SECTIONS: ThesisItemSection[] = ['Progress', 'Admission'];

export async function generateMetadata({ params }: LocaleProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: INTL_NAMESPACE });
  return { title: t('title') };
}

export default async function ThesisPage() {
  const t = await getTranslations(INTL_NAMESPACE);
  const locale = await getLocale();
  const { campaign, studyPlanAvailable } = await getThesisStudentView();

  const itemName = (item: ThesisCampaignItem) => (locale === 'en' ? item.nameEn : item.name);

  return (
    <SubLayout pageTitle={t('title')}>
      <div className="col-span-12 flex flex-col gap-6">
        <div className="max-w-2xl">
          <Heading2>{t('title')}</Heading2>
          <Description>
            {campaign
              ? t('subtitle', {
                  department: campaign.departmentName,
                  year: `${campaign.studyYear}/${campaign.studyYear + 1}`,
                  level: t(`level.${campaign.level}`),
                })
              : t(studyPlanAvailable ? 'not-a-thesis-student' : 'unavailable')}
          </Description>
        </div>
        {campaign && (
          <>
            <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
              <Paragraph className="my-0 text-sm text-neutral-600">{t('supervisor-pending')}</Paragraph>
            </div>
            {SECTIONS.map((section) => {
              const items = campaign.items.filter((item) => item.section === section);
              if (items.length === 0) {
                return null;
              }
              return (
                <div key={section} className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                  <Heading4 className="mt-0 mb-4">{t(`section.${section}`)}</Heading4>
                  <UList className="ml-0 flex list-none flex-col gap-3 text-base">
                    {items.map((item) => (
                      <li key={item.key} className="flex flex-wrap items-center justify-between gap-2">
                        <span>{itemName(item)}</span>
                        <span className="flex items-center gap-2 text-sm text-neutral-600">
                          {item.deadline && t('deadline', { date: formatDate(item.deadline) })}
                          {item.required && <Badge variant="blue">{t('required')}</Badge>}
                        </span>
                      </li>
                    ))}
                  </UList>
                </div>
              );
            })}
          </>
        )}
      </div>
    </SubLayout>
  );
}
