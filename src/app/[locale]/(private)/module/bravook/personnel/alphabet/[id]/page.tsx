import { notFound } from 'next/navigation';

import { BravoPersonnel } from '../../../components/bravo-panels';
import { letters } from '../../../constants';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (id === 'all' || !letters.includes(id)) {
    notFound();
  }
  return <BravoPersonnel letter={id} />;
}
