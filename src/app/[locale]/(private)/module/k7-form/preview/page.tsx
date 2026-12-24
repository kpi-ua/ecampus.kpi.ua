import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { getK7FormFilters, getK7FormPreview, getK7FormRequests } from '@/actions/k7-form.actions';
import { SubLayout } from '@/app/[locale]/(private)/sub-layout';
import { K7_REPORT_REQUEST_STATUS } from '@/types/models/k7-form';

import { GeneratingPreview } from './components/generating-preview';
import { OutdatedPreview } from './components/outdated-preview';
import { K7PreviewContent } from './page.content';

const INTL_NAMESPACE = 'private.k-7';

interface Props {
  searchParams: Promise<{ requestId?: string; all?: string; returnTo?: string }>;
}

export default async function K7PreviewPage({ searchParams }: Props) {
  const [t, { requestId, all, returnTo }] = await Promise.all([getTranslations(INTL_NAMESPACE), searchParams]);

  const returnPath = returnTo?.split('?')[0];
  const backHref =
    returnTo &&
    returnPath &&
    ['/module/k7-form', '/module/k7-form/department', '/module/k7-form/university'].includes(returnPath)
      ? returnTo
      : '/module/k7-form';

  if (!requestId) {
    notFound();
  }

  // The preview itself only needs the captured data, but the download button must wait for the
  // rendered file, and the details payload carries no status — so the request is looked up in the
  // grid data. A failed lookup keeps the preview readable and merely withholds the button.
  // A lecturer may follow an administrator's link to their own report: the administered list is
  // refused to them, but the report is in their own one.
  const [result, requests] = await Promise.all([
    getK7FormPreview(requestId),
    getK7FormRequests({ all: all === 'true' })
      .catch(() => (all === 'true' ? getK7FormRequests({}) : []))
      .catch(() => []),
  ]);
  const request = requests.find((item) => item.k7ReportRequestId === requestId);
  const pdfReady = request?.status === K7_REPORT_REQUEST_STATUS.Ready && Boolean(request.s3StorageKey);
  // The file of an earlier generation stays available until a new one replaces it.
  const fileYear = request?.s3StorageKey ? request.year : undefined;

  if (
    result.outcome === 'notReady' &&
    (!request || request.status === K7_REPORT_REQUEST_STATUS.Ready || request.status === K7_REPORT_REQUEST_STATUS.Error)
  ) {
    throw new Error(`K-7 preview is not available: ${request?.status ?? 'unknown request'}`);
  }

  // Only the outdated screen offers to generate, so only it needs to know whether generation is paused.
  const generationEnabled =
    result.outcome !== 'outdated' ||
    (await getK7FormFilters()
      .then((filters) => filters.generationEnabled)
      .catch(() => true));

  return (
    <SubLayout pageTitle={t('preview.title')} breadcrumbs={[[backHref, t('title')]]}>
      <div className="col-span-12 w-full min-w-0">
        {result.outcome === 'available' && (
          <K7PreviewContent preview={result.preview} pdfReady={pdfReady} backHref={backHref} />
        )}
        {result.outcome === 'notReady' && <GeneratingPreview requestId={requestId} fileYear={fileYear} />}
        {result.outcome === 'outdated' && (
          <OutdatedPreview
            requestId={requestId}
            backHref={backHref}
            generationEnabled={generationEnabled}
            fileYear={fileYear}
          />
        )}
      </div>
    </SubLayout>
  );
}
