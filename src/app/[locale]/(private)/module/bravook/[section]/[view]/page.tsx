import { notFound } from 'next/navigation';

import { bravoVkDictionaries, bravoVkChecks, personnelViews } from '../../constants';
import { BravoVkContent } from '../../page.content';

interface Props {
  params: Promise<{ section: string; view: string }>;
}

export default async function ViewPage({ params }: Props) {
  const { section, view } = await params;
  if (section === 'dictionaries') {
    const dictionary = bravoVkDictionaries.find((key) => key === view);
    if (dictionary) {
      return <BravoVkContent kind="dictionary" dictionary={dictionary} />;
    }
  }
  if (section === 'checks') {
    const item = bravoVkChecks.find(({ path }) => path === view);
    if (item) {
      return <BravoVkContent kind="check" check={item.check} />;
    }
  }
  if (section === 'personnel') {
    const mode = personnelViews.find((key) => key === view);
    if (mode) {
      return <BravoVkContent kind={mode} />;
    }
  }
  notFound();
}
