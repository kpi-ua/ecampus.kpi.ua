'use client';

import { Combobox } from '@base-ui/react/combobox';
import { Check, ChevronDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ComponentProps, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

export interface Option {
  value: string;
  label: string;
}

interface Props extends Omit<ComponentProps<typeof Combobox.Input>, 'className' | 'onChange' | 'value'> {
  options?: Option[];
  defaultOptions?: Option[];
  value: Option[];
  onChange: (value: Option[]) => void;
  emptyIndicator?: React.ReactNode;
  className?: string;
  hideClearAllButton?: boolean;
}

export function useDebounce<T>(value: T, delay?: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay || 500);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

const getLabel = (option: Option) => option.label;
const getValue = (option: Option) => option.value;
const isSameOption = (left: Option, right: Option) => left.value === right.value;

const MultipleSelector = ({
  options,
  defaultOptions,
  value,
  onChange,
  emptyIndicator,
  className,
  hideClearAllButton,
  placeholder,
  disabled,
  ...inputProps
}: Props) => {
  const t = useTranslations('global.combobox');
  const anchor = useRef<HTMLDivElement>(null);

  return (
    <Combobox.Root
      items={options ?? defaultOptions ?? []}
      itemToStringLabel={getLabel}
      itemToStringValue={getValue}
      isItemEqualToValue={isSameOption}
      disabled={disabled}
      multiple
      value={value}
      onValueChange={onChange}
    >
      <div
        ref={anchor}
        className={cn(
          'flex h-10 w-full max-w-full min-w-0 items-center gap-1 rounded-md border border-input bg-white px-2 text-sm focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/50',
          className,
        )}
      >
        <Combobox.Chips className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none]">
          <Combobox.Value>
            {value.map((item) => (
              <Combobox.Chip
                key={item.value}
                className="flex shrink-0 items-center gap-1 rounded-sm bg-neutral-100 px-2 py-1 text-xs whitespace-nowrap"
              >
                {getLabel(item)}
                <Combobox.ChipRemove
                  aria-label={t('remove', { item: getLabel(item) })}
                  className="cursor-pointer rounded-sm text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </Combobox.ChipRemove>
              </Combobox.Chip>
            ))}
          </Combobox.Value>
          <Combobox.Input
            {...inputProps}
            placeholder={value.length === 0 ? placeholder : undefined}
            className="w-0 min-w-8 flex-1 outline-none placeholder:text-muted-foreground"
          />
        </Combobox.Chips>
        {!hideClearAllButton && (
          <Combobox.Clear
            aria-label={t('clear')}
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground"
          >
            <X className="size-4" />
          </Combobox.Clear>
        )}
        <Combobox.Trigger
          aria-label={t('toggle')}
          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground [&[data-popup-open]>svg]:rotate-180"
        >
          <ChevronDown className="size-4" />
        </Combobox.Trigger>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner anchor={anchor} sideOffset={4} align="start" className="z-50">
          <Combobox.Popup className="w-[var(--anchor-width)] rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md">
            <Combobox.Empty className="px-2 py-1.5 text-muted-foreground empty:hidden">
              {emptyIndicator ?? t('noResults')}
            </Combobox.Empty>
            <Combobox.List className="max-h-56 overflow-y-auto">
              {(item: Option) => (
                <Combobox.Item
                  key={item.value}
                  value={item}
                  className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 data-[highlighted]:bg-accent"
                >
                  <span className="flex size-4 shrink-0 items-center">
                    <Combobox.ItemIndicator>
                      <Check className="size-4 text-basic-blue" />
                    </Combobox.ItemIndicator>
                  </span>
                  {getLabel(item)}
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
};

export default MultipleSelector;
