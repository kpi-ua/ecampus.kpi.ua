'use client';

import { useTranslations } from 'next-intl';
import { ReactNode } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from '@/i18n/routing';

const sections = ['employees', 'students', 'responsibilities'] as const;

export function DeanTabs({ children, section }: { children: ReactNode; section: string | null }) {
  const t = useTranslations('private.dean');
  const router = useRouter();

  const handleSectionChange = (value: string) => router.push(`/module/dean/${value}`);

  return (
    <Tabs value={section ?? ''} activationMode="manual" onValueChange={handleSectionChange}>
      <div className="overflow-x-auto">
        <TabsList className="bg-white" size="medium" aria-label={t('title')}>
          {sections.map((item) => (
            <TabsTrigger key={item} value={item} className="h-9">
              {t(item)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value={section ?? ''} className="mt-5 min-w-0">
        {children}
      </TabsContent>
    </Tabs>
  );
}
