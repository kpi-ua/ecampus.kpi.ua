'use client';

import { parseAsString, useQueryState } from 'nuqs';
import { ReactNode } from 'react';

import { Tabs } from '@/components/ui/tabs';

interface Props {
  /** The tabs shown; the first is open when the URL names none of them. */
  tabs: string[];
  className?: string;
  children: ReactNode;
}

/** Tabs whose open one is kept in the URL, so that going back from a card or a reload opens the same tab. */
export const UrlTabs = ({ tabs, className, children }: Props) => {
  const [tab, setTab] = useQueryState('tab', parseAsString);
  const value = tab && tabs.includes(tab) ? tab : tabs[0];

  return (
    <Tabs value={value} onValueChange={(next) => setTab(next === tabs[0] ? null : next)} className={className}>
      {children}
    </Tabs>
  );
};
