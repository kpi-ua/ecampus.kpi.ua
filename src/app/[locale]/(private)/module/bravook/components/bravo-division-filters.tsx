import { useTranslations } from 'next-intl';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { divisionFilterGroups } from '../constants';

interface Props {
  hidden: ReadonlySet<number | string>;
  onChange: (hidden: Set<number | string>) => void;
}

export const BravoDivisionFilters = ({ hidden, onChange }: Props) => {
  const t = useTranslations('private.bravo-vk.divisionFilters');

  const setVisibility = (keys: readonly (string | number)[], value: string) => {
    const next = new Set(hidden);
    for (const key of keys) {
      if (value === 'hide') {
        next.add(key);
      } else {
        next.delete(key);
      }
    }
    onChange(next);
  };

  return (
    <div className="flex flex-wrap items-start gap-6">
      {(['status', 'type'] as const).map((group) => (
        <fieldset key={group} className="grid gap-3">
          <legend className="mb-3 text-sm font-semibold">{t(group)}</legend>
          {divisionFilterGroups[group].map(({ label, keys }) => {
            const count = keys.filter((key: string | number) => hidden.has(key)).length;
            const value = count === 0 ? 'show' : count === keys.length ? 'hide' : '';
            return (
              <div key={label} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2">
                  {label === 'active' && <span className="size-3 rounded-sm bg-green-300" />}
                  {label === 'closed' && <span className="size-3 rounded-sm bg-orange-300" />}
                  {t(label)}
                </span>
                <RadioGroup
                  className="flex gap-3"
                  aria-label={t(label)}
                  value={value}
                  onValueChange={(choice) => setVisibility(keys, choice)}
                >
                  {(['hide', 'show'] as const).map((choice) => (
                    <Label key={choice} className="flex cursor-pointer items-center gap-1.5">
                      <RadioGroupItem value={choice} />
                      {t(choice)}
                    </Label>
                  ))}
                </RadioGroup>
              </div>
            );
          })}
        </fieldset>
      ))}
    </div>
  );
};
