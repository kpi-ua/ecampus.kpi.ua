import { notFound } from 'next/navigation';

import { parseAsId } from '@/lib/search-params';

import { letters } from '../../../../constants';
import { BravoVkContent } from '../../../../page.content';

interface Props {
  params: Promise<{ section: string; view: string; id: string; letter: string }>;
}

export default async function DivisionLetterPage({ params }: Props) {
  const { section, view, id, letter } = await params;
  const divisionId = parseAsId.parse(id);
  if (section !== 'personnel' || view !== 'divisions' || !divisionId || letter === 'all' || !letters.includes(letter)) {
    notFound();
  }
  return <BravoVkContent kind="alphabet" divisionId={divisionId} letter={letter} />;
}
