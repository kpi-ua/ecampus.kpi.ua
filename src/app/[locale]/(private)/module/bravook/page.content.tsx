'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { BravoDirectory } from './components/bravo-directory';
import { BravoDictionary, BravoChecks, BravoPersonnel, BravoReviewPanel } from './components/bravo-panels';
import { BravoVkSearch } from './components/bravo-vk-search';
import { bravoVkChecks, bravoVkDictionaries } from './constants';

type Detail = { kind: 'employee' | 'division' | 'staff'; id: number };

export const BravoVkContent = () => {
  const t = useTranslations('private.bravo-vk');
  const back = useTranslations('global.navigation');
  const [detail, setDetail] = useState<Detail>();
  const openEmployee = (id: number) => setDetail({ kind: 'employee', id });
  const openDivision = (id: number) => setDetail({ kind: 'division', id });
  const openStaff = (id: number) => setDetail({ kind: 'staff', id });
  const closeDetail = () => setDetail(undefined);

  return (
    <Tabs defaultValue="dictionaries" onValueChange={closeDetail}>
      <TabsList size="small" className="flex-wrap justify-start">
        <TabsTrigger value="dictionaries">{t('dictionaries')}</TabsTrigger>
        <TabsTrigger value="personnel">{t('personnel')}</TabsTrigger>
        <TabsTrigger value="checks">{t('checks')}</TabsTrigger>
      </TabsList>
      <div hidden={!!detail}>
        <TabsContent value="dictionaries">
          <Tabs defaultValue="division-types">
            <TabsList size="small" className="flex-wrap justify-start" aria-label={t('dictionaries')}>
              {bravoVkDictionaries.map((key) => (
                <TabsTrigger key={key} value={key}>
                  {t(`dictionary.${key}`)}
                </TabsTrigger>
              ))}
            </TabsList>
            {bravoVkDictionaries.map((key) => (
              <TabsContent key={key} value={key}>
                <BravoDictionary dictionary={key} onDivision={openDivision} />
              </TabsContent>
            ))}
          </Tabs>
        </TabsContent>
        <TabsContent value="personnel">
          <Tabs defaultValue="search">
            <TabsList size="small" className="flex-wrap justify-start" aria-label={t('personnel')}>
              <TabsTrigger value="search">{t('search')}</TabsTrigger>
              <TabsTrigger value="alphabet">{t('alphabet')}</TabsTrigger>
              <TabsTrigger value="divisions">{t('dictionary.divisions')}</TabsTrigger>
            </TabsList>
            <TabsContent value="search">
              <BravoVkSearch onEmployee={openEmployee} />
            </TabsContent>
            <TabsContent value="alphabet">
              <BravoPersonnel onEmployee={openEmployee} />
            </TabsContent>
            <TabsContent value="divisions">
              <BravoDirectory onDivision={openStaff} />
            </TabsContent>
          </Tabs>
        </TabsContent>
        <TabsContent value="checks">
          <Tabs defaultValue={bravoVkChecks[0]}>
            <TabsList size="small" className="flex-wrap justify-start" aria-label={t('checks')}>
              {bravoVkChecks.map((check) => (
                <TabsTrigger key={check} value={check}>
                  {t(check)}
                </TabsTrigger>
              ))}
            </TabsList>
            {bravoVkChecks.map((check) => (
              <TabsContent key={check} value={check}>
                <BravoChecks check={check} onEmployee={openEmployee} />
              </TabsContent>
            ))}
          </Tabs>
        </TabsContent>
      </div>
      {detail && (
        <div className="mt-4 flex flex-col gap-4">
          <Button className="self-start" variant="secondary" onClick={closeDetail}>
            {back('back')}
          </Button>
          {detail.kind === 'employee' && <BravoReviewPanel id={detail.id} onDivision={openDivision} />}
          {detail.kind === 'division' && (
            <BravoDictionary dictionary="divisions" divisionId={detail.id} onDivision={openStaff} />
          )}
          {detail.kind === 'staff' && <BravoPersonnel divisionId={detail.id} onEmployee={openEmployee} />}
        </div>
      )}
    </Tabs>
  );
};
