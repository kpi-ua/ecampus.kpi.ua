import { ReactNode } from 'react';

import { Card } from '@/components/ui/card';

interface Props {
  children: ReactNode;
}

export const DeputyDeanTableCard = ({ children }: Props) => (
  <Card className="flex w-full max-w-[1320px] min-w-0 flex-col gap-6 rounded-[20px] bg-white p-5 shadow-lg sm:p-6">
    {children}
  </Card>
);
