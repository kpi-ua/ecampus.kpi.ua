import { notFound } from 'next/navigation';

import { parseAsId } from '@/lib/search-params';

import { BravoVkContent } from '../../../../page.content';

interface Props {
  params: Promise<{ section: string; view: string; facultyId: string }>;
}

export default async function DepartmentsPage({ params }: Props) {
  const { section, view, facultyId } = await params;
  const id = parseAsId.parse(facultyId);
  if (section !== 'personnel' || view !== 'divisions' || !id) {
    notFound();
  }
  return <BravoVkContent kind="divisions" facultyId={id} />;
}
