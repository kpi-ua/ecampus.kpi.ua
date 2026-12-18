'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { disconnectLms, getLmsAuthorizationUrl } from '@/actions/lms-sync.actions';
import { Heading4, Paragraph } from '@/components/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { LmsProvider, LmsProviderState } from '@/types/models/lms-sync';

import { useLmsErrorToast } from './use-lms-error-toast';

interface Props {
  journalId: number;
  providers: LmsProviderState[];
}

export const LmsConnections = ({ journalId, providers }: Props) => {
  const t = useTranslations('private.lms-sync');
  const router = useRouter();
  const { errorToast } = useServerErrorToast();
  const lmsErrorToast = useLmsErrorToast();
  const [pending, setPending] = useState<LmsProvider | null>(null);

  const connect = async (provider: LmsProvider) => {
    setPending(provider);
    try {
      const result = await getLmsAuthorizationUrl(journalId, provider);
      if (result.ok) {
        window.location.assign(result.data.url);
        return;
      }
      lmsErrorToast(result.error);
    } catch {
      errorToast();
    }
    setPending(null);
  };

  const disconnect = async (provider: LmsProvider) => {
    setPending(provider);
    try {
      const result = await disconnectLms(provider);
      if (!result.ok) {
        lmsErrorToast(result.error);
      }
      router.refresh();
    } catch {
      errorToast();
    }
    setPending(null);
  };

  return (
    <Card className="flex flex-col gap-4 rounded-3xl p-4 sm:p-6">
      <Heading4 className="my-0">{t('connection.title')}</Heading4>
      <Paragraph className="my-0 text-sm text-muted-foreground">{t('connection.about')}</Paragraph>
      {providers.map(({ provider, connectionRequired, requiresConsent }) => (
        <div key={provider} className="flex flex-wrap items-center gap-3">
          <Paragraph className="my-0 min-w-40 font-semibold">{t(`provider.${provider}`)}</Paragraph>
          <Badge variant={connectionRequired || !requiresConsent ? 'neutral' : 'success'}>
            {t(
              connectionRequired
                ? 'connection.required'
                : requiresConsent
                  ? 'connection.connected'
                  : 'connection.site-wide',
            )}
          </Badge>
          {connectionRequired ? (
            <Button size="small" loading={pending === provider} onClick={() => connect(provider)}>
              {t('connection.connect')}
            </Button>
          ) : (
            requiresConsent && (
              <Button
                size="small"
                variant="tertiary"
                loading={pending === provider}
                onClick={() => disconnect(provider)}
              >
                {t('connection.disconnect')}
              </Button>
            )
          )}
        </div>
      ))}
      {providers.some((p) => p.connectionRequired) && (
        <Paragraph className="my-0 text-sm text-muted-foreground">{t('connection.hint')}</Paragraph>
      )}
    </Card>
  );
};
