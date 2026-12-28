import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getBravoVkCheck, getBravoVkDictionary } from '@/actions/bravo-vk.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/i18n/routing';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { bravoVkDictionaries } from '@/types/models/bravo-vk';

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
  const data = route.section === 'dictionaries' ? await getBravoVkDictionary(route.dictionary, route.divisionId) : null;
  const employees = route.section === 'checks' ? await getBravoVkCheck(route.check) : null;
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
        {route.section === 'dictionaries' && data && (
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
            <BravoVkDictionaryTable
              data={{ ...data, rows: data.rows.slice(offset, offset + PAGE_SIZE_DEFAULT) }}
              offset={offset}
              divisionLinks={route.dictionary === 'divisions' && !route.divisionId}
            />
          </>
        )}
        {route.section === 'checks' && employees && (
          <>
            <BravoVkTabs
              label={t('checks')}
              tabs={bravoVkChecks.map((check) => ({
                href: getCheckPath(check),
                label: t(check),
                active: route.check === check,
              }))}
            />
            {employees.length > 0 && (
              <Button asChild className="self-start" variant="secondary">
                <a href={`/api/bravo-vk/export/${locale}/${route.check}`}>{t('export')}</a>
              </Button>
            )}
            <BravoVkEmployeeTable employees={employees.slice(offset, offset + PAGE_SIZE_DEFAULT)} />
          </>
        )}
        {route.section === 'employees' && <BravoVkSearch />}
        {pagesCount > 1 && <BravoVkPagination locale={locale} path={currentPath} page={page} pagesCount={pagesCount} />}
        <a className="self-start underline" href={`${process.env.OLD_CAMPUS_URL}/tutor/index.php?mode=bravook`}>
          {t('legacy')}
        </a>
      </Card>
    </SubLayout>
  );
}
