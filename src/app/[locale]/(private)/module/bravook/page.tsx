import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { createLoader, parseAsInteger, parseAsStringEnum, type SearchParams } from 'nuqs/server';

import { getBravoVkCheck, getBravoVkDictionary } from '@/actions/bravo-vk.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Link } from '@/i18n/routing';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { parseAsId } from '@/lib/search-params';
import { type LocaleProps } from '@/types/locale-props';
import { bravoVkDictionaries, BravoVkCheck } from '@/types/models/bravo-vk';

import { BravoVkDictionaryTable } from './components/bravo-vk-dictionary-table';
import { BravoVkEmployeeTable } from './components/bravo-vk-employee-table';
import { BravoVkSearch } from './components/bravo-vk-search';

const INTL_NAMESPACE = 'private.bravo-vk';
const MODULE_PATH = '/module/bravook';
const checks = Object.values(BravoVkCheck);
const loadQuery = createLoader({
  check: parseAsStringEnum(checks),
  page: parseAsInteger.withDefault(1),
  dictionary: parseAsStringEnum([...bravoVkDictionaries]),
  divisionId: parseAsId,
});

interface Props extends LocaleProps {
  searchParams: Promise<SearchParams>;
}

export const generateMetadata = async ({ params }: LocaleProps) => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'global.modules' });
  return { title: t('bravook') };
};

export default async function BravoVkPage({ params, searchParams }: Props) {
  if (process.env.APP_ENV !== 'development') {
    notFound();
  }

  const [{ locale }, modules, t, query] = await Promise.all([
    params,
    getTranslations('global.modules'),
    getTranslations(INTL_NAMESPACE),
    loadQuery(searchParams),
  ]);
  const { dictionary } = query;
  const divisionId = dictionary === 'divisions' ? query.divisionId : null;
  const data = dictionary ? await getBravoVkDictionary(dictionary, divisionId ?? undefined) : null;
  const rows = !dictionary && query.check ? await getBravoVkCheck(query.check) : null;
  const totalCount = data?.rows.length ?? rows?.length ?? 0;
  const page = Math.min(Math.max(1, query.page), Math.max(1, Math.ceil(totalCount / PAGE_SIZE_DEFAULT)));
  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  return (
    <SubLayout pageTitle={modules('bravook')}>
      <Card className="col-span-full flex min-w-0 flex-col gap-5 p-4 sm:p-6">
        <nav className="flex flex-wrap gap-2">
          <Button asChild variant={query.check || dictionary ? 'secondary' : 'primary'}>
            <Link href={MODULE_PATH}>{t('personnel')}</Link>
          </Button>
          <Button asChild variant={dictionary ? 'primary' : 'secondary'}>
            <Link href={{ pathname: MODULE_PATH, query: { dictionary: bravoVkDictionaries[0] } }}>
              {t('dictionaries')}
            </Link>
          </Button>
          {checks.map((check) => (
            <Button key={check} asChild variant={!dictionary && query.check === check ? 'primary' : 'secondary'}>
              <Link href={{ pathname: MODULE_PATH, query: { check } }}>{t(check)}</Link>
            </Button>
          ))}
        </nav>
        {dictionary && data ? (
          <>
            <nav className="flex flex-wrap gap-2">
              {bravoVkDictionaries.map((key) => (
                <Button key={key} asChild variant={key === dictionary && !divisionId ? 'primary' : 'secondary'}>
                  <Link href={{ pathname: MODULE_PATH, query: { dictionary: key } }}>{t(`dictionary.${key}`)}</Link>
                </Button>
              ))}
            </nav>
            <Heading2>{divisionId ? t('divisionDetails', { id: divisionId }) : t(`dictionary.${dictionary}`)}</Heading2>
            <BravoVkDictionaryTable
              data={{ ...data, rows: data.rows.slice(offset, offset + PAGE_SIZE_DEFAULT) }}
              offset={offset}
              path={MODULE_PATH}
              divisionLinks={dictionary === 'divisions' && !divisionId}
            />
            {totalCount > PAGE_SIZE_DEFAULT && (
              <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={totalCount} />
            )}
          </>
        ) : query.check && rows ? (
          <>
            <Heading2>{t(query.check)}</Heading2>
            {rows.length > 0 && (
              <Button asChild className="self-start" variant="secondary">
                <a href={`/api/bravo-vk/export?check=${query.check}&locale=${locale}`}>{t('export')}</a>
              </Button>
            )}
            <BravoVkEmployeeTable employees={rows.slice(offset, offset + PAGE_SIZE_DEFAULT)} />
            {rows.length > PAGE_SIZE_DEFAULT && (
              <PaginationWithLinks page={page} pageSize={PAGE_SIZE_DEFAULT} totalCount={rows.length} />
            )}
          </>
        ) : (
          <BravoVkSearch />
        )}
        <a className="self-start underline" href={`${process.env.OLD_CAMPUS_URL}/tutor/index.php?mode=bravook`}>
          {t('legacy')}
        </a>
      </Card>
    </SubLayout>
  );
}
