'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { startTransition, useOptimistic, type ReactNode } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from '@/i18n/routing';

import { INTL_NAMESPACE } from '../../constants';

interface Props {
  missing: boolean;
  children: ReactNode;
}

export function DisciplineTabs({ missing, children }: Props) {
  const t = useTranslations(INTL_NAMESPACE);
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = missing ? 'missing' : 'all';
  const [active, setActive] = useOptimistic<string>(current);

  const handleTabChange = (value: string) => {
    const path = '/module/deans-office/disciplines' + (value === 'missing' ? '/missing' : '');
    const query = searchParams.toString();
    startTransition(() => {
      setActive(value);
      router.push(query ? path + '?' + query : path, { scroll: false });
    });
  };

  return (
    <Tabs value={active} onValueChange={handleTabChange} activationMode="manual" className="min-w-0">
      <div className="overflow-x-auto">
        <TabsList size="small" aria-label={t('disciplines')}>
          <TabsTrigger value="all">{t('disciplineSettings')}</TabsTrigger>
          <TabsTrigger value="missing">{t('missing')}</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value={active} className="mt-6 min-w-0" aria-busy={active !== current}>
        {active === current ? children : <Skeleton className="h-44 w-full" />}
      </TabsContent>
    </Tabs>
  );
}
