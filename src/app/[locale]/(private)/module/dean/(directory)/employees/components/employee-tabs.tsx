'use client';

import { useTranslations } from 'next-intl';
import { useSelectedLayoutSegment } from 'next/navigation';
import { useQueryState } from 'nuqs';
import queryString from 'query-string';
import { type ReactNode } from 'react';

import { Heading2 } from '@/components/typography';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from '@/i18n/routing';

import { departmentSearchParams } from '../../../search-params';

const paths = {
  staffDirectory: '/module/dean/employees',
  contacts: '/module/dean/employees/contacts',
  lecturerSurveys: '/module/dean/employees/lecturer-surveys',
} as const;
const views = Object.keys(paths) as (keyof typeof paths)[];

export function EmployeeTabs({ children }: { children: ReactNode }) {
  const t = useTranslations('private.dean');
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  const active = segment === 'lecturer-surveys' ? 'lecturerSurveys' : (segment ?? 'staffDirectory');
  const [departmentId] = useQueryState('departmentId', departmentSearchParams.departmentId);
  return (
    <Tabs
      value={active}
      activationMode="manual"
      onValueChange={(view) =>
        router.push(
          queryString.stringifyUrl(
            { url: paths[view as keyof typeof paths], query: { departmentId } },
            { skipNull: true },
          ),
        )
      }
    >
      <Card className="grid min-w-0 gap-6 rounded-3xl p-4 sm:p-6">
        <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-3">
          <Heading2 className="text-2xl leading-8 lg:text-2xl lg:leading-8">{t('employees')}</Heading2>
          <div className="max-w-full overflow-x-auto">
            <TabsList size="small" className="bg-white" aria-label={t('employees')}>
              {views.map((view) => (
                <TabsTrigger key={view} value={view}>
                  {t(view)}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>
        <TabsContent value={active} className="mt-0 grid min-w-0 gap-6">
          {children}
        </TabsContent>
      </Card>
    </Tabs>
  );
}
