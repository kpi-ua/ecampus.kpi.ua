import { type ReactNode } from 'react';

import { DeputyDeanPageLayout } from './components/dean-deputy-page-layout';

export default function Layout({ children }: { children: ReactNode }) {
  return <DeputyDeanPageLayout>{children}</DeputyDeanPageLayout>;
}
