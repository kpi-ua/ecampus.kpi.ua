import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { createLoader, parseAsInteger, parseAsStringEnum, type SearchParams } from 'nuqs/server';

import { getBravoVkCheck } from '@/actions/bravo-vk.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Heading2 } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Link } from '@/i18n/routing';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/common';
import { type LocaleProps } from '@/types/locale-props';
import { BravoVkCheck } from '@/types/models/bravo-vk';

import { BravoVkEmployeeTable } from './components/bravo-vk-employee-table';
import { BravoVkSearch } from './components/bravo-vk-search';

const INTL_NAMESPACE = 'private.bravo-vk';
const MODULE_PATH = '/module/bravook';
const checks = Object.values(BravoVkCheck);
const loadQuery = createLoader({ check: parseAsStringEnum(checks), page: parseAsInteger.withDefault(1) });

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
  const rows = query.check ? await getBravoVkCheck(query.check) : null;
  const page = Math.min(Math.max(1, query.page), Math.max(1, Math.ceil((rows?.length ?? 0) / PAGE_SIZE_DEFAULT)));
  const offset = (page - 1) * PAGE_SIZE_DEFAULT;

  return (
    <SubLayout pageTitle={modules('bravook')}>
      <Card className="col-span-full flex min-w-0 flex-col gap-5 p-4 sm:p-6">
        <nav className="flex flex-wrap gap-2">
          <Button asChild variant={query.check ? 'secondary' : 'primary'}>
            <Link href={MODULE_PATH}>{t('personnel')}</Link>
          </Button>
          {checks.map((check) => (
            <Button key={check} asChild variant={query.check === check ? 'primary' : 'secondary'}>
              <Link href={{ pathname: MODULE_PATH, query: { check } }}>{t(check)}</Link>
            </Button>
          ))}
        </nav>
        {query.check && rows ? (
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
