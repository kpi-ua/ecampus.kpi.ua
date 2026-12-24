import { useTranslations } from 'next-intl';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { DownloadPdfButton } from './download-pdf-button';

interface Props {
  requestId: string;
  /** The academic year of the file generated earlier, or undefined when there is none. */
  fileYear?: number;
}

export const GeneratingPreview = ({ requestId, fileYear }: Props) => {
  const t = useTranslations('private.k-7.preview');

  return (
    <Alert>
      <AlertTitle>{t('generatingTitle')}</AlertTitle>
      <AlertDescription>
        {t('generatingDescription')}
        {fileYear !== undefined && ` ${t('generatingFileNotice')}`}
      </AlertDescription>
      {fileYear !== undefined && (
        <div className="mt-4">
          <DownloadPdfButton requestId={requestId} year={fileYear} />
        </div>
      )}
    </Alert>
  );
};
