import { getTranslations } from 'next-intl/server';
import { type NextRequest } from 'next/server';
import { constants } from 'node:http2';

import { getBravoVkCheck } from '@/actions/bravo-vk.actions';
import { DEFAULT_LOCALE, LOCALE } from '@/i18n/routing';
import { createCsvResponse } from '@/lib/csv-response';
import { BravoVkCheck } from '@/types/models/bravo-vk';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ locale: string; check: string }> }) {
  if (process.env.APP_ENV !== 'development') {
    return new Response(null, { status: constants.HTTP_STATUS_NOT_FOUND });
  }

  const { locale: requestedLocale, check: requestedCheck } = await params;
  const check = Object.values(BravoVkCheck).find((value) => value === requestedCheck);
  if (!check) {
    return new Response(null, { status: constants.HTTP_STATUS_BAD_REQUEST });
  }

  const locale = requestedLocale === LOCALE.EN ? LOCALE.EN : DEFAULT_LOCALE;
  const [t, employees] = await Promise.all([
    getTranslations({ locale, namespace: 'private.bravo-vk' }),
    getBravoVkCheck(check),
  ]);
  return createCsvResponse(
    [
      [t('employeeId'), t('lastName'), t('firstName'), t('middleName')],
      ...employees.map(({ id, lastName, firstName, middleName }) => [id, lastName, firstName, middleName]),
    ],
    `bravo-vk-${check}.csv`,
  );
}
