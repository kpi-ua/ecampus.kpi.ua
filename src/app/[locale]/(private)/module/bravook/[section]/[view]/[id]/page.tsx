import { notFound } from 'next/navigation';

import { parseAsId } from '@/lib/search-params';

import { letters } from '../../../constants';
import { BravoVkContent } from '../../../page.content';

interface Props {
  params: Promise<{ section: string; view: string; id: string }>;
}

export default async function DetailPage({ params }: Props) {
  const { section, view, id } = await params;
  if (section === 'personnel' && view === 'alphabet' && id !== 'all' && letters.includes(id)) {
    return <BravoVkContent kind="alphabet" letter={id} />;
  }
  const recordId = parseAsId.parse(id);
  if (!recordId) {
    notFound();
  }
  if (section === 'dictionaries' && view === 'divisions') {
    return <BravoVkContent kind="dictionary" dictionary="divisions" divisionId={recordId} />;
  }
  if (section === 'personnel' && view === 'search') {
    return <BravoVkContent kind="employee" id={recordId} />;
  }
  if (section === 'personnel' && view === 'divisions') {
    return <BravoVkContent kind="alphabet" divisionId={recordId} />;
  }
  notFound();
}
