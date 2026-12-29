import { notFound } from 'next/navigation';

import { redirect } from '@/i18n/routing';

import { bravoVkSections, sectionPaths } from '../constants';

interface Props {
  params: Promise<{ locale: string; section: string }>;
}

export default async function SectionPage({ params }: Props) {
  const { locale, section } = await params;
  const active = bravoVkSections.find((value) => value === section);
  if (!active) {
    notFound();
  }
  return redirect({ href: sectionPaths[active], locale });
}
