'use client';

import { useTranslations } from 'next-intl';
import { useParams, useSelectedLayoutSegments } from 'next/navigation';
import type { ReactNode } from 'react';

import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from '@/i18n/routing';

import {
  BRAVO_VK_PATH,
  bravoVkSections,
  bravoVkDictionaries,
  bravoVkChecks,
  personnelViews,
  sectionPaths,
} from '../constants';

export const BravoNavigation = ({ children }: { children: ReactNode }) => {
  const t = useTranslations('private.bravo-vk');
  const modules = useTranslations('global.modules');
  const router = useRouter();
  const [section, view] = useSelectedLayoutSegments();
  const { id, letter, facultyId } = useParams<{
    id?: string;
    letter?: string;
    facultyId?: string;
  }>();
  const active = bravoVkSections.find((value) => value === section);
  if (!active) {
    return children;
  }
  const views =
    active === 'dictionaries'
      ? bravoVkDictionaries.map((key) => ({ path: key, label: t(`dictionary.${key}`) }))
      : active === 'checks'
        ? bravoVkChecks.map(({ path, check }) => ({ path, label: t(check) }))
        : personnelViews.map((path) => ({ path, label: t(path === 'divisions' ? 'dictionary.divisions' : path) }));
  const selected = views.find((item) => item.path === view);
  if (!selected) {
    return children;
  }

  const base = `${BRAVO_VK_PATH}/${active}`;
  const breadcrumbs = [
    [BRAVO_VK_PATH, modules('bravook')],
    [sectionPaths[active], t(active)],
  ];
  let title = selected.label;
  if (facultyId) {
    breadcrumbs.push([`${base}/${view}`, title]);
    title = t('facultyDepartments', { id: facultyId });
  }
  if (id) {
    breadcrumbs.push([`${base}/${view}`, title]);
    title = view === 'alphabet' ? id : view === 'search' ? t('employeeDetails', { id }) : t('divisionDetails', { id });
  }
  if (letter) {
    breadcrumbs.push([`${base}/${view}/${id}`, title]);
    title = letter;
  }
  const handleSectionChange = (value: string) => {
    const next = bravoVkSections.find((item) => item === value);
    if (next) {
      router.push(sectionPaths[next]);
    }
  };
  const handleViewChange = (value: string) => router.push(`${base}/${value}`);
  return (
    <SubLayout pageTitle={title} breadcrumbs={breadcrumbs}>
      <Card className="col-span-full min-w-0 p-4 sm:p-6">
        <Tabs value={active} activationMode="manual" onValueChange={handleSectionChange}>
          <TabsList size="small" className="flex-wrap justify-start" aria-label={modules('bravook')}>
            {bravoVkSections.map((key) => (
              <TabsTrigger key={key} value={key}>
                {t(key)}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={active}>
            <Tabs value={view} activationMode="manual" onValueChange={handleViewChange}>
              <TabsList size="small" className="flex-wrap justify-start" aria-label={t(active)}>
                {views.map(({ path, label }) => (
                  <TabsTrigger key={path} value={path}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <TabsContent value={view} className="grid min-w-0 gap-4">
                {children}
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </Card>
    </SubLayout>
  );
};
