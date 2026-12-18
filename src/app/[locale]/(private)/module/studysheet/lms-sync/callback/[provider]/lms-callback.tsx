'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { completeLmsAuthorization } from '@/actions/lms-sync.actions';
import { Paragraph } from '@/components/typography';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/routing';
import { LmsProvider, LmsSyncError } from '@/types/models/lms-sync';

import { LMS_SYNC_PATH } from '../../constants';

interface Props {
  provider: LmsProvider;
  code?: string;
  state?: string;
  journalsUrl: string;
}

export const LmsCallback = ({ provider, code, state, journalsUrl }: Props) => {
  const t = useTranslations('private.lms-sync');
  const router = useRouter();
  const [error, setError] = useState<LmsSyncError | 'denied' | 'failed' | null>(code && state ? null : 'denied');
  // A code is good for one exchange; React may run the effect twice in development.
  const started = useRef(false);

  useEffect(() => {
    if (!code || !state || started.current) {
      return;
    }
    started.current = true;

    completeLmsAuthorization(provider, code, state)
      .then((result) => {
        if (result.ok) {
          router.replace(`${LMS_SYNC_PATH}/${result.data.journalId}`);
        } else {
          setError(result.error);
        }
      })
      .catch(() => setError('failed'));
  }, [provider, code, state, router]);

  if (!error) {
    return <Paragraph className="mt-3 text-muted-foreground">{t('callback.progress')}</Paragraph>;
  }

  return (
    <div className="mt-3 flex flex-col items-start gap-4">
      <Paragraph className="my-0">
        {error === 'denied'
          ? t('callback.denied')
          : error === 'failed'
            ? t('error.LmsUnavailable')
            : t(`error.${error}`)}
      </Paragraph>
      <Button asChild variant="secondary" size="small">
        <a href={journalsUrl}>{t('callback.back')}</a>
      </Button>
    </div>
  );
};
