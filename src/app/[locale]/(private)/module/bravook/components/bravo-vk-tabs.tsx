import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  tabs: { href: string; label: string; active: boolean }[];
}

export const BravoVkTabs = ({ label, tabs }: Props) => (
  <nav aria-label={label} className="border-b border-neutral-400">
    <ul className="flex flex-wrap gap-y-2 pb-2 text-sm font-semibold">
      {tabs.map((tab) => (
        <li key={tab.href} className="border-e border-neutral-400 px-4 first:ps-0 last:border-e-0">
          <Link
            prefetch={false}
            href={tab.href}
            aria-current={tab.active ? 'page' : undefined}
            className={cn('text-basic-blue hover:underline', tab.active && 'text-amber-700')}
          >
            {tab.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);
