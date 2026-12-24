'use client';

import { useMutation } from '@tanstack/react-query';
import { ChevronDown, Download } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import {
  AttestationFiltersProvider,
  useAttestationFilters,
} from '@/app/[locale]/(private)/module/curatorlecturer/components/group-curator-view/attestation/hooks/use-attestation-filters';
import { CuratorFilters } from '@/app/[locale]/(private)/module/curatorlecturer/types';
import { exportAttestations } from '@/app/[locale]/(private)/module/curatorlecturer/utils/export-attestations';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';

import { AttestationControls } from './attestation-controls';
import { AttestationDisciplines } from './attestation-disciplines';
import { AttestationStudents } from './attestation-students';

interface Props {
  groupId: number;
  groupName: string;
  filters: CuratorFilters;
  defaultYearId: number;
}

export const AttestationTab = ({ defaultYearId, ...props }: Props) => (
  <AttestationFiltersProvider defaultYearId={defaultYearId}>
    <AttestationTabContent {...props} />
  </AttestationFiltersProvider>
);
const AttestationTabContent = ({ groupId, groupName, filters }: Omit<Props, 'defaultYearId'>) => {
  const t = useTranslations('private.curatorlecturer.group-curator');
  const state = useAttestationFilters();
  const { errorToast } = useServerErrorToast();
  const exportId = useId();
  const studentsExport = useMutation({
    mutationFn: () => exportAttestations('students', groupId, state.params),
    onError: () => errorToast(),
  });
  const marksExport = useMutation({
    mutationFn: () => exportAttestations('marks', groupId, state.params),
    onError: () => errorToast(),
  });
  const disciplinesExport = useMutation({
    mutationFn: () => exportAttestations('disciplines', groupId, state.params),
    onError: () => errorToast(),
  });
  return (
    <Tabs defaultValue="students" className="flex flex-col gap-6">
      <AttestationControls
        groupName={groupName}
        filters={filters}
        exportButton={
          <>
            <TabsContent value="students" role="presentation" id={`${exportId}-students`} className="mt-0">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="small"
                    icon={<Download />}
                    loading={studentsExport.isPending || marksExport.isPending}
                    disabled={!state.enabled}
                  >
                    {t('export-menu')}
                    <ChevronDown />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => studentsExport.mutate()}>{t('export-summary')}</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => marksExport.mutate()}>{t('export-marks')}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TabsContent>
            <TabsContent value="disciplines" role="presentation" id={`${exportId}-disciplines`} className="mt-0">
              <Button
                variant="secondary"
                size="small"
                loading={disciplinesExport.isPending}
                disabled={!state.enabled}
                onClick={() => disciplinesExport.mutate()}
              >
                <Download />
                {t('export')}
              </Button>
            </TabsContent>
          </>
        }
      />
      <TabsContent value="students" className="mt-0">
        <AttestationStudents groupId={groupId} filters={filters} />
      </TabsContent>
      <TabsContent value="disciplines" className="mt-0">
        <AttestationDisciplines groupId={groupId} filters={filters} />
      </TabsContent>
    </Tabs>
  );
};
