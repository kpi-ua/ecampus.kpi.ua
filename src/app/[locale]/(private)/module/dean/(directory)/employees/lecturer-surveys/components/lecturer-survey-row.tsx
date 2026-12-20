'use client';

import { type ReactNode, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { TableCell, TableRow } from '@/components/ui/table';
import { TableExpandButton } from '@/components/ui/table-expand-button';
import { Show } from '@/components/utils/show';

export function LecturerSurveyRow({
  lecturer,
  responses,
  average,
  weightedAverage,
  children,
}: {
  lecturer: string;
  responses: number;
  average: string;
  weightedAverage: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  const handleToggle = () => setExpanded((value) => !value);

  return (
    <>
      <TableRow>
        <TableCell>{lecturer}</TableCell>
        <TableCell>{responses}</TableCell>
        <TableCell>
          <Badge variant="default" className="border">
            {average}
          </Badge>
        </TableCell>
        <TableCell>
          <Badge variant="default" className="border">
            {weightedAverage}
          </Badge>
        </TableCell>
        <TableCell>
          <TableExpandButton expanded={expanded} onToggle={handleToggle} />
        </TableCell>
      </TableRow>
      <TableRow hidden={!expanded}>
        <TableCell colSpan={5} className="px-3 pt-0 pb-3">
          <Show when={expanded}>{children}</Show>
        </TableCell>
      </TableRow>
    </>
  );
}
