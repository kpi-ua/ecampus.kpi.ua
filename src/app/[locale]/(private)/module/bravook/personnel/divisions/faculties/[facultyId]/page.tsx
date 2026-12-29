import { notFound } from 'next/navigation';

import { parseAsId } from '@/lib/search-params';

import { BravoDirectory } from '../../../../components/bravo-directory';

interface Props {
  params: Promise<{ facultyId: string }>;
}

export default async function Page({ params }: Props) {
  const { facultyId } = await params;
  const recordId = parseAsId.parse(facultyId);
  if (!recordId) {
    notFound();
  }
  return <BravoDirectory facultyId={recordId} />;
}
