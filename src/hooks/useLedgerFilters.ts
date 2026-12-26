import { useMemo, useState } from "react";
import { addDays, addMonths, today, type DateRange } from "@/lib/finance";

export const periods = [
  { id: "month", label: "This month" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
  { id: "6m", label: "Last 6 months" },
  { id: "12m", label: "Last 12 months" },
  { id: "custom", label: "Custom range" },
] as const;

export type Period = (typeof periods)[number]["id"];

export interface LedgerFilters {
  period: Period;
  custom: DateRange | null;
  accountId: string | null;
}

const monthsBack = (count: number, to: string): DateRange => ({
  from: `${addMonths(to.slice(0, 7), 1 - count)}-01`,
  to,
});

function rangeOf({ period, custom }: LedgerFilters): DateRange {
  const to = today();
  switch (period) {
    case "month":
      return monthsBack(1, to);
    case "90d":
      return { from: addDays(to, -89), to };
    case "6m":
      return monthsBack(6, to);
    case "12m":
      return monthsBack(12, to);
    case "custom":
      if (custom) return custom;
  }
  return { from: addDays(to, -29), to };
}

export function useLedgerFilters(defaultPeriod: Period) {
  const initial = useMemo<LedgerFilters>(
    () => ({ period: defaultPeriod, custom: null, accountId: null }),
    [defaultPeriod]
  );
  const [filters, setFilters] = useState(initial);
  const range = useMemo(() => rangeOf(filters), [filters]);

  const active =
    Number(filters.period !== defaultPeriod) + Number(!!filters.accountId);

  return {
    filters,
    range,
    active,
    change: (next: Partial<LedgerFilters>) =>
      setFilters((current) => ({ ...current, ...next })),
    reset: () => setFilters(initial),
  };
}
