import { type ReactNode } from 'react';

import { DeansOfficeNavigation } from '../components/deans-office-navigation';
export default function DisciplinesLayout({ children }: { children: ReactNode }) {
  return <DeansOfficeNavigation disciplines>{children}</DeansOfficeNavigation>;
}
