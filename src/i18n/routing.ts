import { createNavigation } from 'next-intl/navigation';
import { defineRouting } from 'next-intl/routing';
import { createElement, type ComponentProps } from 'react';

export enum LOCALE {
  UK = 'uk',
  EN = 'en',
}

export const LOCALES = ['uk', 'en'];

export const DEFAULT_LOCALE = 'uk';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
});

const { Link: NavigationLink, redirect, usePathname, useRouter } = createNavigation(routing);

// Next.js prefetches every visible link by default, which made up most of the requests to ecampus (KBX-1812).
export const Link = ({ prefetch = false, ...props }: ComponentProps<typeof NavigationLink>) =>
  createElement(NavigationLink, { prefetch, ...props });

export { redirect, usePathname, useRouter };
