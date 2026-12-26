"use client";

import {
  Button,
  DateRangePicker,
  Select,
  SelectItem,
  type DateRangePickerProps,
} from "@heroui/react";
import { parseDate } from "@internationalized/date";
import { useAccounts } from "@/hooks/useAccounts";
import {
  periods,
  type LedgerFilters,
  type Period,
} from "@/hooks/useLedgerFilters";
import type { DateRange } from "@/lib/finance";

const ALL = "all";

// HeroUI brings its own copy of the date package, so the two types never match.
const toPickerValue = (range: DateRange | null) =>
  (range && {
    start: parseDate(range.from),
    end: parseDate(range.to),
  }) as unknown as DateRangePickerProps["value"];

interface LedgerFilterBarProps {
  filters: LedgerFilters;
  active: number;
  onChange: (next: Partial<LedgerFilters>) => void;
  onReset: () => void;
}

export function LedgerFilterBar({
  filters: { period, custom, accountId },
  active,
  onChange,
  onReset,
}: LedgerFilterBarProps) {
  const { accounts } = useAccounts();
  const choices = [{ id: ALL, name: "All accounts" }, ...accounts];

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
      <Select
        aria-label="Period"
        variant="bordered"
        size="sm"
        className="w-full sm:w-44"
        selectedKeys={[period]}
        disallowEmptySelection
        onSelectionChange={(keys) =>
          onChange({ period: Array.from(keys)[0] as Period })
        }
      >
        {periods.map(({ id, label }) => (
          <SelectItem key={id}>{label}</SelectItem>
        ))}
      </Select>
      {period === "custom" && (
        <DateRangePicker
          aria-label="Custom range"
          variant="bordered"
          size="sm"
          className="w-full sm:w-72"
          visibleMonths={2}
          value={toPickerValue(custom)}
          onChange={(value) =>
            onChange({
              custom: value && {
                from: String(value.start),
                to: String(value.end),
              },
            })
          }
        />
      )}
      <Select
        aria-label="Account"
        variant="bordered"
        size="sm"
        className="w-full sm:w-52"
        items={choices}
        selectedKeys={[accountId ?? ALL]}
        disallowEmptySelection
        onSelectionChange={(keys) => {
          const id = String(Array.from(keys)[0]);
          onChange({ accountId: id === ALL ? null : id });
        }}
      >
        {({ id, name }) => <SelectItem key={id}>{name}</SelectItem>}
      </Select>
      {active > 0 && (
        <Button size="sm" variant="light" onPress={onReset}>
          Reset
        </Button>
      )}
    </div>
  );
}
