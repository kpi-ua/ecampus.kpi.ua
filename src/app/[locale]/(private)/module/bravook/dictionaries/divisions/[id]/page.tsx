import { notFound } from 'next/navigation';

import { parseAsId } from '@/lib/search-params';

import { BravoDictionary } from '../../../components/bravo-panels';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const recordId = parseAsId.parse(id);
  if (!recordId) {
    notFound();
  }
  return <BravoDictionary dictionary="divisions" divisionId={recordId} />;
}
