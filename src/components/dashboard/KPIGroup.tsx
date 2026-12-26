"use client";

import type { ComponentType } from "react";
import {
  CreditCard,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Hint } from "@/components/ui/Hint";
import { percentChange, type totals } from "@/lib/finance";
import { cn, formatCurrency, formatPercentage } from "@/lib/utils";

type Totals = ReturnType<typeof totals>;

interface Kpi {
  key: keyof Totals;
  title: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
  format: (value: number) => string;
  /** Spending more is not good news. */
  lowerIsBetter?: boolean;
}

const kpis: Kpi[] = [
  {
    key: "revenue",
    title: "Total Revenue",
    icon: DollarSign,
    color: "bg-emerald-500/10 text-emerald-500",
    format: formatCurrency,
  },
  {
    key: "expenses",
    title: "Total Expenses",
    icon: CreditCard,
    color: "bg-rose-500/10 text-rose-500",
    format: formatCurrency,
    lowerIsBetter: true,
  },
  {
    key: "profit",
    title: "Net Profit",
    icon: Wallet,
    color: "bg-blue-500/10 text-blue-500",
    format: formatCurrency,
  },
  {
    key: "clients",
    title: "Active Clients",
    icon: Users,
    color: "bg-violet-500/10 text-violet-500",
    format: (value) => Math.round(value).toLocaleString(),
  },
];

interface KPIGroupProps {
  now: Totals;
  before: Totals;
  /** What the change is measured against, for the tooltip. */
  comparedWith: string;
}

export function KPIGroup({ now, before, comparedWith }: KPIGroupProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {kpis.map(({ key, title, icon: Icon, color, format, lowerIsBetter }) => {
        const change = percentChange(now[key], before[key]);
        const rising = change !== null && change > 0;
        const Trend = rising ? TrendingUp : TrendingDown;
        return (
          <div
            key={key}
            className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 lg:p-6"
          >
            <div className="mb-4 flex items-start justify-between">
              <div className={cn("rounded-xl p-2.5", color)}>
                <Icon className="h-5 w-5" />
              </div>
              {change !== null && (
                <Hint label={comparedWith}>
                  <span
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium",
                      change === 0
                        ? "bg-secondary text-muted-foreground"
                        : rising !== !!lowerIsBetter
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive"
                    )}
                  >
                    {change !== 0 && <Trend className="h-3.5 w-3.5" />}
                    {formatPercentage(change)}
                  </span>
                </Hint>
              )}
            </div>
            <p className="mb-1 text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold tracking-tight lg:text-3xl">
              <AnimatedNumber
                value={now[key]}
                duration={0.7}
                formatValue={format}
              />
            </p>
          </div>
        );
      })}
    </div>
  );
}
