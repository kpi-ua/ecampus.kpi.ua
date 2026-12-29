import { notFound } from 'next/navigation';

import { parseAsId } from '@/lib/search-params';

import { BravoPersonnel } from '../../../../components/bravo-panels';
import { letters } from '../../../../constants';

interface Props {
  params: Promise<{ id: string; letter: string }>;
}

export default async function Page({ params }: Props) {
  const { id, letter } = await params;
  const recordId = parseAsId.parse(id);
  if (!recordId || letter === 'all' || !letters.includes(letter)) {
    notFound();
  }
  return <BravoPersonnel divisionId={recordId} letter={letter} />;
}
