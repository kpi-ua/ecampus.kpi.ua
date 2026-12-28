import { useTranslations } from 'next-intl';

import { DSR_PATH, getAttestationPath, getCurrentControlPath } from '../routes';
import { DsrTabs } from './dsr-tabs';

export function DsrNavigation({
  activeTab,
}: {
  activeTab?: 'student-counts' | 'attestation' | 'sheets' | 'current-control';
}) {
  const t = useTranslations('private.dsr-reporting');

  return (
    <DsrTabs
      activeTab={activeTab ?? ''}
      tabs={[
        { value: 'student-counts', label: t('studentCounts'), href: DSR_PATH },
        { value: 'attestation', label: t('attestationReports'), href: getAttestationPath() },
        { value: 'sheets', label: t('sheets'), href: DSR_PATH + '/sheets' },
        { value: 'current-control', label: t('currentControl'), href: getCurrentControlPath() },
      ]}
    />
  );
}
