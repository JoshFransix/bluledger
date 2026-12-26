"use client";

import { DashboardLayout } from "@/components/DashboardLayout";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/Card";
import {
  DynamicRevenueChart,
  DynamicExpensesChart,
  DynamicCashflowChart,
  DynamicExpensesCategoryChart,
} from "@/components/charts";
import { useTransactions } from "@/hooks/useTransactions";
import { useAccounts } from "@/hooks/useAccounts";
import { useMemo } from "react";
import { Download, FileBarChart } from "lucide-react";
import { Button } from "@heroui/react";
import { LedgerFilterBar } from "@/components/ui/LedgerFilterBar";
import { useGoals } from "@/hooks/useGoals";
import { useLedgerFilters } from "@/hooks/useLedgerFilters";
import {
  byMonth,
  forAccount,
  percentChange,
  rangeBefore,
  totals,
  within,
} from "@/lib/finance";
import { cn, formatDay } from "@/lib/utils";

function ChartSkeleton() {
  return (
    <div className="w-full h-[300px] lg:h-[350px] animate-pulse bg-secondary/50 rounded-lg" />
  );
}

/** Printed in light colours, because browsers leave dark backgrounds out. */
function printReport() {
  const { classList } = document.documentElement;
  const wasDark = classList.contains("dark");
  if (wasDark) {
    classList.replace("dark", "light");
    window.addEventListener(
      "afterprint",
      () => classList.replace("light", "dark"),
      { once: true }
    );
  }
  window.print();
}

export default function ReportsPage() {
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  const { isLoading: accountsLoading } = useAccounts();
  const { goals } = useGoals();
  const { filters, range, active, change, reset } = useLedgerFilters("12m");

  const inAccount = useMemo(
    () => forAccount(transactions, filters.accountId),
    [transactions, filters.accountId]
  );
  const filteredTransactions = useMemo(
    () => within(inAccount, range),
    [inAccount, range]
  );
  const months = useMemo(
    // Goals are for the whole organization, so one account is not measured against them.
    () => byMonth(inAccount, range, filters.accountId ? [] : goals),
    [inAccount, range, goals, filters.accountId]
  );

  const now = totals(filteredTransactions);
  const before = totals(within(inAccount, rangeBefore(range)));
  const marginOf = ({ profit, revenue }: typeof now) =>
    revenue > 0 ? (profit / revenue) * 100 : 0;

  // Prepare expenses by category
  const expensesByCategory = useMemo(() => {
    const categoryData: Record<string, number> = {};
    filteredTransactions
      .filter((t) => t.type === "EXPENSE")
      .forEach((t) => {
        const category = t.category || "Uncategorized";
        categoryData[category] =
          (categoryData[category] || 0) + Number(t.amount);
      });

    const totalExpenses = Object.values(categoryData).reduce(
      (sum: number, amount: number) => sum + amount,
      0
    );

    return Object.entries(categoryData)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6); // Top 6 categories
  }, [filteredTransactions]);

  const isLoading = transactionsLoading || accountsLoading;
  const hasData = transactions.length > 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  };

  return (
    <DashboardLayout title="Reports">
      <PageTransition>
        <PageHeader
          title="Financial Reports"
          description={`${formatDay(range.from)} to ${formatDay(range.to)}`}
        >
          <Button
            startContent={<Download className="w-4 h-4" />}
            color="primary"
            className="print:hidden"
            isDisabled={isLoading || !hasData}
            onPress={printReport}
          >
            Print or save as PDF
          </Button>
        </PageHeader>

        <LedgerFilterBar
          filters={filters}
          active={active}
          onChange={change}
          onReset={reset}
        />

        {!isLoading && !hasData ? (
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center max-w-md">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <FileBarChart className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Data Available</h3>
              <p className="text-muted-foreground mb-6">
                Create transactions to see detailed financial reports and
                analytics
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 lg:mb-8">
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-32 bg-secondary/50 rounded-lg animate-pulse"
                  />
                ))
              ) : (
                <>
                  <SummaryCard
                    title="Total Revenue"
                    value={formatCurrency(now.revenue)}
                    change={percentChange(now.revenue, before.revenue)}
                  />
                  <SummaryCard
                    title="Total Expenses"
                    value={formatCurrency(now.expenses)}
                    change={percentChange(now.expenses, before.expenses)}
                    lowerIsBetter
                  />
                  <SummaryCard
                    title="Net Profit"
                    value={formatCurrency(now.profit)}
                    change={percentChange(now.profit, before.profit)}
                  />
                  <SummaryCard
                    title="Profit Margin"
                    value={`${marginOf(now).toFixed(1)}%`}
                    change={
                      before.revenue > 0
                        ? marginOf(now) - marginOf(before)
                        : null
                    }
                    unit=" points"
                  />
                </>
              )}
            </section>

            {/* Revenue Analysis */}
            <section className="mb-6 lg:mb-8">
              <Card className="break-inside-avoid">
                <CardHeader>
                  <CardTitle>Revenue Analysis</CardTitle>
                  <CardDescription>
                    Income by month, against your target if you have set one
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <ChartSkeleton />
                  ) : (
                    <DynamicRevenueChart data={months} />
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Expenses Grid */}
            <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6 mb-6 lg:mb-8">
              <Card className="break-inside-avoid">
                <CardHeader>
                  <CardTitle>Expenses vs Budget</CardTitle>
                  <CardDescription>
                    Red months went over the budget you set
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <ChartSkeleton />
                  ) : (
                    <DynamicExpensesChart data={months} />
                  )}
                </CardContent>
              </Card>

              <Card className="break-inside-avoid">
                <CardHeader>
                  <CardTitle>Expenses by Category</CardTitle>
                  <CardDescription>
                    Breakdown of expenses across different transaction
                    categories
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <ChartSkeleton />
                  ) : (
                    <DynamicExpensesCategoryChart data={expensesByCategory} />
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Cashflow */}
            <section>
              <Card className="break-inside-avoid">
                <CardHeader>
                  <CardTitle>Cash Flow Analysis</CardTitle>
                  <CardDescription>
                    Track cash inflows, outflows, and net position from your
                    transactions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <ChartSkeleton />
                  ) : (
                    <DynamicCashflowChart
                      data={months.map(({ month, revenue, expenses }) => ({
                        month,
                        inflow: revenue,
                        outflow: expenses,
                      }))}
                    />
                  )}
                </CardContent>
              </Card>
            </section>
          </>
        )}
      </PageTransition>
    </DashboardLayout>
  );
}

interface SummaryCardProps {
  title: string;
  value: string;
  /** Null when there is no earlier period to compare with. */
  change: number | null;
  unit?: string;
  lowerIsBetter?: boolean;
}

function SummaryCard({
  title,
  value,
  change,
  unit = "%",
  lowerIsBetter = false,
}: SummaryCardProps) {
  const isGood = change !== null && (lowerIsBetter ? change <= 0 : change >= 0);
  return (
    <Card className="p-4 lg:p-5">
      <p className="text-sm text-muted-foreground mb-1">{title}</p>
      <p className="text-2xl font-bold mb-2">{value}</p>
      {change === null ? (
        <span className="text-sm text-muted-foreground">
          No earlier period to compare
        </span>
      ) : (
        <span
          className={cn(
            "text-sm font-medium",
            isGood ? "text-success" : "text-destructive"
          )}
        >
          {change >= 0 ? "+" : ""}
          {change.toFixed(1)}
          {unit} from the period before
        </span>
      )}
    </Card>
  );
}
