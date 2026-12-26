'use client';

import { useId } from 'react';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface Props<Value extends string | number> {
  label: string;
  allLabel?: string;
  value: Value | null;
  options: { value: Value; label: string }[];
  onChange: (value: Value | null) => void;
  className?: string;
  disabled?: boolean;
  fitContent?: boolean;
}

const getOptionKey = (value: string | number) => typeof value + ':' + value;

export const FilterSelect = <Value extends string | number>({
  label,
  allLabel,
  value,
  options,
  onChange,
  className,
  disabled,
  fitContent,
}: Props<Value>) => {
  const id = useId();

  const handleValueChange = (next: string) => {
    if (next === 'all') {
      onChange(null);
      return;
    }

    const option = options.find(({ value }) => getOptionKey(value) === next);
    if (option) {
      onChange(option.value);
    }
  };

  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <Label className="shrink-0 text-neutral-700" htmlFor={id}>
        {label}
      </Label>
      <Select
        disabled={disabled}
        value={value === null ? 'all' : getOptionKey(value)}
        onValueChange={handleValueChange}
      >
        <SelectTrigger
          id={id}
          variant="small"
          className={cn('min-w-0 bg-white text-left', fitContent ? 'w-auto' : 'flex-1')}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allLabel && <SelectItem value="all">{allLabel}</SelectItem>}
          {options.map(({ value: optionValue, label: optionLabel }) => (
            <SelectItem key={getOptionKey(optionValue)} value={getOptionKey(optionValue)}>
              {optionLabel}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
