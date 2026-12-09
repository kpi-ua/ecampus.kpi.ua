import { redirect } from '@/i18n/routing';
import { LocaleProps } from '@/types/locale-props';

export default async function DeanPage({ params }: LocaleProps) {
  const { locale } = await params;

  return redirect({ href: '/module/dean/employees', locale });
}
