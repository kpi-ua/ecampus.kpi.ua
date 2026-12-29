import { BravoVkCheck } from '@/types/models/bravo-vk';

import { BravoChecks } from '../../components/bravo-panels';

export default function Page() {
  return <BravoChecks check={BravoVkCheck.InvalidNameCharacters} />;
}
