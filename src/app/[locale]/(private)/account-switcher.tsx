'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { SessionAccountsInfo, switchAccount } from '@/actions/auth.actions';
import { CheckRegular, UsersThree } from '@/app/images';
import { Paragraph } from '@/components/typography/paragraph';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useServerErrorToast } from '@/hooks/use-server-error-toast';
import { USER_CATEGORIES } from '@/lib/constants/common';

interface Props {
  sessionAccounts: SessionAccountsInfo;
}

export const AccountSwitcher = ({ sessionAccounts }: Props) => {
  const t = useTranslations('private.profile.account-switcher');
  const tUserCategory = useTranslations('global.user-category');
  const { errorToast } = useServerErrorToast();
  const [isPending, startTransition] = useTransition();
  const { accounts, activeAccountId } = sessionAccounts;

  const handleSelect = (accountId: number) => {
    if (accountId === activeAccountId) {
      return;
    }

    startTransition(async () => {
      try {
        await switchAccount(accountId);
      } catch {
        errorToast();
      }
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" icon={<UsersThree />} loading={isPending} aria-label={t('title')} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64 bg-basic-white">
        <DropdownMenuLabel>{t('title')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accounts.map((account) => (
          <DropdownMenuItem
            key={account.id}
            className="justify-between gap-4"
            disabled={isPending}
            onSelect={() => handleSelect(account.id)}
          >
            <div className="flex flex-col">
              <Paragraph className="m-0 text-sm leading-sm">{account.username}</Paragraph>
              <Paragraph className="m-0 text-xs text-neutral-500">
                {account.roles.map((role) => tUserCategory(USER_CATEGORIES[role])).join(', ')}
              </Paragraph>
            </div>
            {account.id === activeAccountId && <CheckRegular aria-label={t('active')} />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
