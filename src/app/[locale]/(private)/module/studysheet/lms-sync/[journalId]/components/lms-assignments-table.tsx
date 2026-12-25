'use client';

import { useTranslations } from 'next-intl';

import { Paragraph } from '@/components/typography';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/utils';
import { LmsAssignmentSetting, LmsPreviewAssignment, LmsProvider } from '@/types/models/lms-sync';

interface Props {
  provider: LmsProvider;
  assignments: LmsPreviewAssignment[];
  settings: LmsAssignmentSetting[];
  onChange: (setting: LmsAssignmentSetting) => void;
}

export const LmsAssignmentsTable = ({ provider, assignments, settings, onChange }: Props) => {
  const t = useTranslations('private.lms-sync.settings');
  const byId = new Map(settings.map((s) => [s.assignmentId, s]));

  if (assignments.length === 0) {
    return (
      <Paragraph className="my-0 py-6 text-center text-sm text-muted-foreground">{t(`empty.${provider}`)}</Paragraph>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('included')}</TableHead>
          <TableHead>{t('assignment')}</TableHead>
          <TableHead>{t('max-points')}</TableHead>
          <TableHead>{t('due')}</TableHead>
          <TableHead>{t('weight')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assignments.map((assignment) => {
          const gradable = (assignment.maxPoints ?? 0) > 0;
          const setting = byId.get(assignment.id) ?? {
            assignmentId: assignment.id,
            included: assignment.included,
            weight: assignment.weight,
          };

          return (
            <TableRow key={assignment.id}>
              <TableCell>
                <Checkbox
                  checked={gradable && setting.included}
                  disabled={!gradable}
                  onCheckedChange={(checked) => onChange({ ...setting, included: checked === true })}
                  aria-label={assignment.title}
                />
              </TableCell>
              <TableCell>{assignment.title}</TableCell>
              <TableCell>
                {gradable ? (
                  assignment.maxPoints
                ) : (
                  <Paragraph className="my-0 text-sm text-muted-foreground">{t('ungraded')}</Paragraph>
                )}
              </TableCell>
              <TableCell>{assignment.dueDate ? formatDate(assignment.dueDate) : '—'}</TableCell>
              <TableCell>
                <Input
                  size="small"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  className="w-24"
                  disabled={!gradable || !setting.included}
                  value={setting.weight}
                  onChange={(event) => onChange({ ...setting, weight: Number(event.target.value) })}
                  aria-label={`${t('weight')}: ${assignment.title}`}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
