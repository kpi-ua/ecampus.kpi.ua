import { TableEmptyRow } from '@/components/ui/table';
interface Props {
  colSpan: number;
  title: string;
  description: string;
}
export function OfficeEmptyRow({ colSpan, title, description }: Props) {
  return (
    <TableEmptyRow colSpan={colSpan}>
      <div className="flex min-h-44 flex-col items-center justify-center gap-2 text-center text-sm">
        <span className="font-semibold">{title}</span>
        <span className="text-muted-foreground">{description}</span>
      </div>
    </TableEmptyRow>
  );
}
