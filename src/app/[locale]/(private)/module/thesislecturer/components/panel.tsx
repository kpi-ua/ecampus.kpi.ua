import { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** The white block that holds one part of a thesis page. */
export const Panel = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('rounded-2xl bg-white p-4 shadow-sm sm:p-6', className)} {...props} />
);
