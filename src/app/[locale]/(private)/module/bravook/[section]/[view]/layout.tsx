import type { ReactNode } from 'react';

import { BravoNavigation } from '../../components/bravo-navigation';

export default function ViewLayout({ children }: { children: ReactNode }) {
  return <BravoNavigation>{children}</BravoNavigation>;
}
