import { Badge } from '@/components/ui/badge';
interface Props {
  value: number;
}
export const DeputyDeanCount = ({ value }: Props) =>
  value === 0 ? (
    <Badge variant="neutral" className="border">
      0
    </Badge>
  ) : (
    value
  );
