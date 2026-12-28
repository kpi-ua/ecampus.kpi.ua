import { getTranslations } from 'next-intl/server';
import { notFound, unstable_rethrow } from 'next/navigation';

import {
  getBravoReview,
  getBravoSubdivisions,
  browseBravoEmployees,
  getBravoVkCheck,
  getBravoVkDictionary,
} from '@/actions/bravo-vk.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/i18n/routing';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { bravoVkDictionaries } from '@/types/models/bravo-vk';

import { BravoDirectory } from '../components/bravo-directory';
import { BravoEmployee } from '../components/bravo-employee';
import { BravoMapping } from '../components/bravo-mapping';
import { BravoVkDictionaryTable } from '../components/bravo-vk-dictionary-table';
import { BravoVkEmployeeTable } from '../components/bravo-vk-employee-table';
import { BravoVkPagination } from '../components/bravo-vk-pagination';
import { BravoVkSearch } from '../components/bravo-vk-search';
import { BravoVkTabs } from '../components/bravo-vk-tabs';
import { BRAVO_VK_PATH, bravoVkChecks, getCheckPath, getDictionaryPath, parseBravoVkRoute } from '../routes';

const INTL_NAMESPACE = 'private.bravo-vk';

interface Props {
  params: Promise<{ locale: string; segments?: string[] }>;
}

export const generateMetadata = async ({ params }: Props) => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'global.modules' });
  return { title: t('bravook') };
};

export default async function BravoVkPage({ params }: Props) {
  if (process.env.APP_ENV !== 'development') {
    notFound();
  }

  const [{ locale, segments }, modules, t] = await Promise.all([
    params,
    getTranslations('global.modules'),
    getTranslations(INTL_NAMESPACE),
  ]);
  const route = parseBravoVkRoute(segments);
  const load = async <T,>(request: Promise<T>) => {
    try {
      return await request;
    } catch (error) {
      unstable_rethrow(error);
      return null;
    }
  };
  const personnel = route.section === 'employees' ? route : null;
  const data =
    route.section === 'dictionaries' ? await load(getBravoVkDictionary(route.dictionary, route.divisionId)) : null;
  const employees = route.section === 'checks' ? await load(getBravoVkCheck(route.check)) : null;
  const review = personnel?.employeeId ? await load(getBravoReview(personnel.employeeId)) : null;
  const divisions =
    personnel?.mode === 'divisions' && !personnel.divisionId ? await load(getBravoVkDictionary('divisions')) : null;
  const directory =
    personnel?.divisionId || personnel?.mode === 'alphabet'
      ? await load(browseBravoEmployees(personnel.divisionId ?? undefined))
      : null;
  const mappingId = route.section === 'dictionaries' ? route.divisionId : undefined;
  const subdivisions = mappingId ? await load(getBravoSubdivisions()) : null;
  const unavailable =
    (route.section === 'dictionaries' && !data) ||
    (route.section === 'checks' && !employees) ||
    (mappingId && !subdivisions) ||
    (personnel && personnel.mode !== 'search' && !review && !divisions && !directory);
  const pagesCount = Math.max(1, Math.ceil((data?.rows.length ?? employees?.length ?? 0) / PAGE_SIZE_DEFAULT));
  const page = Math.min(route.page, pagesCount);
  const offset = (page - 1) * PAGE_SIZE_DEFAULT;
  const currentPath =
    route.section === 'dictionaries'
      ? getDictionaryPath(route.dictionary, route.divisionId)
      : route.section === 'checks'
        ? getCheckPath(route.check)
        : `${BRAVO_VK_PATH}/employees`;

  return (
    <SubLayout pageTitle={modules('bravook')}>
      <Card className="col-span-full flex min-w-0 flex-col gap-5 p-4 sm:p-6">
        <BravoVkTabs
          label={modules('bravook')}
          tabs={[
            { href: BRAVO_VK_PATH, label: t('dictionaries'), active: route.section === 'dictionaries' },
            { href: `${BRAVO_VK_PATH}/employees`, label: t('personnel'), active: route.section === 'employees' },
            { href: getCheckPath(bravoVkChecks[0]), label: t('checks'), active: route.section === 'checks' },
          ]}
        />
        {route.section === 'dictionaries' && (
          <>
            <BravoVkTabs
              label={t('dictionaries')}
              tabs={bravoVkDictionaries.map((key) => ({
                href: getDictionaryPath(key),
                label: t(`dictionary.${key}`),
                active: key === route.dictionary,
              }))}
            />
            {route.divisionId && (
              <Link className="self-start underline" href={getDictionaryPath('divisions')}>
                {t('dictionary.divisions')}
              </Link>
            )}
            {data && (
              <BravoVkDictionaryTable
                data={{ ...data, rows: data.rows.slice(offset, offset + PAGE_SIZE_DEFAULT) }}
                offset={offset}
                divisionLinks={route.dictionary === 'divisions' && !route.divisionId}
              />
            )}
            {mappingId && data?.rows.length && subdivisions ? (
              <BravoMapping key={mappingId} id={mappingId} subdivisions={subdivisions} />
            ) : null}
          </>
        )}
        {route.section === 'checks' && (
          <>
            <BravoVkTabs
              label={t('checks')}
              tabs={bravoVkChecks.map((check) => ({
                href: getCheckPath(check),
                label: t(check),
                active: route.check === check,
              }))}
            />
            {employees && employees.length > 0 && (
              <Button asChild className="self-start" variant="secondary">
                <a href={`/api/bravo-vk/export/${locale}/${route.check}`}>{t('export')}</a>
              </Button>
            )}
            {employees && <BravoVkEmployeeTable employees={employees.slice(offset, offset + PAGE_SIZE_DEFAULT)} />}
          </>
        )}
        {personnel && (
          <>
            <BravoVkTabs
              label={t('personnel')}
              tabs={[
                { href: `${BRAVO_VK_PATH}/employees`, label: t('search'), active: personnel.mode === 'search' },
                {
                  href: `${BRAVO_VK_PATH}/employees/alphabet`,
                  label: t('alphabet'),
                  active: personnel.mode === 'alphabet',
                },
                {
                  href: `${BRAVO_VK_PATH}/employees/divisions`,
                  label: t('dictionary.divisions'),
                  active: personnel.mode === 'divisions',
                },
              ]}
            />
            {personnel.mode === 'search' && <BravoVkSearch />}
            {review && <BravoEmployee key={review.person.id} review={review} />}
            {(divisions || directory) && (
              <BravoDirectory
                key={currentPath + (personnel.divisionId ?? personnel.mode)}
                divisions={divisions}
                employees={directory}
              />
            )}
          </>
        )}
        {unavailable && <Paragraph role="alert">{t('unavailable')}</Paragraph>}
        {pagesCount > 1 && <BravoVkPagination locale={locale} path={currentPath} page={page} pagesCount={pagesCount} />}
      </Card>
    </SubLayout>
  );
}
