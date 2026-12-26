"use client";

import { DashboardLayout } from "@/components/DashboardLayout";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { KPIGroup } from "@/components/dashboard/KPIGroup";
import { TransactionsTable } from "@/components/dashboard/TransactionsTable";
import {
  DynamicRevenueChart,
  DynamicExpensesChart,
  DynamicCashflowChart,
} from "@/components/charts";
import { Download, Filter, RefreshCw, LayoutDashboard } from "lucide-react";
import { useTransactions } from "@/hooks/useTransactions";
import { useAccounts } from "@/hooks/useAccounts";
import { useGoals } from "@/hooks/useGoals";
import { useLedgerFilters } from "@/hooks/useLedgerFilters";
import { useOrganizations } from "@/hooks/useOrganizations";
import { CreateAccountModal } from "@/components/modals/CreateAccountModal";
import { CreateTransactionModal } from "@/components/modals/CreateTransactionModal";
import { useMemo, useState } from "react";
import { cn, formatDay } from "@/lib/utils";
import {
  byMonth,
  forAccount,
  rangeBefore,
  totals,
  within,
} from "@/lib/finance";
import { LedgerFilterBar } from "@/components/ui/LedgerFilterBar";
import { downloadCsv } from "@/lib/csv";
import { Hint } from "@/components/ui/Hint";
import Link from "next/link";

function ChartSkeleton() {
  return (
    <div className="w-full h-[300px] lg:h-[350px] animate-pulse bg-secondary/50 rounded-lg" />
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="h-16 animate-pulse bg-secondary/50 rounded-lg"
        />
      ))}
    </div>
  );
}

function KPISkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className="h-32 animate-pulse bg-secondary/50 rounded-lg"
        />
      ))}
    </div>
  );
}

function GoalLink({ label }: { label: string }) {
  return (
    <Link
      href="/settings?tab=goals"
      className="mt-1 inline-block text-sm text-primary hover:underline"
    >
      Set a {label}
    </Link>
  );
}

export default function DashboardPage() {
  const {
    transactions,
    isLoading: transactionsLoading,
    refetch: refetchTransactions,
  } = useTransactions();
  const {
    accounts,
    isLoading: accountsLoading,
    refetch: refetchAccounts,
  } = useAccounts();
  const { currentOrg } = useOrganizations();
  const { goals } = useGoals();
  const { filters, range, active, change, reset } = useLedgerFilters("30d");
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Check if user can edit (admin or member, not viewer)
  const canEdit = currentOrg?.role !== "viewer";

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refetchTransactions(), refetchAccounts()]);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const handleExport = () => {
    const headers = [
      "Date",
      "Description",
      "Type",
      "Category",
      "Client",
      "Amount",
    ];
    const rows = shown.map((t) => [
      t.date.slice(0, 10),
      t.description || "",
      t.type,
      t.category || "",
      t.client?.name || "",
      t.amount,
    ]);
    downloadCsv("transactions", [headers, ...rows]);
  };

  const inAccount = useMemo(
    () => forAccount(transactions, filters.accountId),
    [transactions, filters.accountId]
  );
  const shown = useMemo(() => within(inAccount, range), [inAccount, range]);
  const months = useMemo(
    // Goals are for the whole organization, so one account is not measured against them.
    () => byMonth(inAccount, range, filters.accountId ? [] : goals),
    [inAccount, range, goals, filters.accountId]
  );
  const canSetGoals = canEdit && !filters.accountId;
  const hasTarget = months.some(({ target }) => target !== null);
  const hasBudget = months.some(({ budget }) => budget !== null);
  const earlier = rangeBefore(range);
  const comparedWith = `Compared with ${formatDay(earlier.from)} to ${formatDay(earlier.to)}`;

  const isLoading = transactionsLoading || accountsLoading;
  const hasData = transactions.length > 0 || accounts.length > 0;

  return (
    <DashboardLayout title="Dashboard">
      <PageTransition>
        <PageHeader
          title="Dashboard"
          description={`${formatDay(range.from)} to ${formatDay(range.to)}`}
        >
          <button
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            aria-label="Filters"
            className="flex items-center gap-2 px-4 py-2 rounded-lg 
                           bg-secondary hover:bg-secondary/80 transition-colors text-sm font-medium"
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {active > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground">
                {active}
              </span>
            )}
          </button>
          <button
            onClick={handleExport}
            aria-label="Export"
            disabled={shown.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg 
                           bg-primary text-primary-foreground hover:bg-primary/90 
                           transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </PageHeader>

        {showFilters && (
          <LedgerFilterBar
            filters={filters}
            active={active}
            onChange={change}
            onReset={reset}
          />
        )}

        {!isLoading && !hasData ? (
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center max-w-md">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <LayoutDashboard className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Welcome to BluLedger
              </h3>
              <p className="text-muted-foreground mb-6">
                Get started by creating your first account and recording your
                first transaction.
              </p>
              {canEdit && (
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => setIsAccountModalOpen(true)}
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                  >
                    Create Account
                  </button>
                  <button
                    onClick={() => setIsTransactionModalOpen(true)}
                    className="px-6 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors font-medium"
                  >
                    Add Transaction
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <section className="mb-6 lg:mb-8">
              {isLoading ? (
                <KPISkeleton />
              ) : (
                <KPIGroup
                  now={totals(shown)}
                  before={totals(within(inAccount, earlier))}
                  comparedWith={comparedWith}
                />
              )}
            </section>

            {/* Charts Grid */}
            <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6 mb-6 lg:mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Revenue Overview</CardTitle>
                    {canSetGoals && !hasTarget && (
                      <GoalLink label="revenue target" />
                    )}
                  </div>
                  <Hint label="Refresh">
                    <button
                      aria-label="Refresh"
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      className="p-2 rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
                    >
                      <RefreshCw
                        className={cn(
                          "w-4 h-4 text-muted-foreground transition-transform duration-500",
                          isRefreshing && "animate-spin"
                        )}
                      />
                    </button>
                  </Hint>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <ChartSkeleton />
                  ) : (
                    <DynamicRevenueChart data={months} />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>
                      {hasBudget ? "Expenses vs Budget" : "Expenses"}
                    </CardTitle>
                    {canSetGoals && !hasBudget && <GoalLink label="budget" />}
                  </div>
                  <Hint label="Refresh">
                    <button
                      aria-label="Refresh"
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      className="p-2 rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
                    >
                      <RefreshCw
                        className={cn(
                          "w-4 h-4 text-muted-foreground transition-transform duration-500",
                          isRefreshing && "animate-spin"
                        )}
                      />
                    </button>
                  </Hint>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <ChartSkeleton />
                  ) : (
                    <DynamicExpensesChart data={months} />
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Cashflow Timeline */}
            <section className="mb-6 lg:mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Cashflow Timeline</CardTitle>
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

            {/* Recent Transactions */}
            <section>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Transactions</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      The latest in this period
                    </p>
                  </div>
                  <Link
                    href="/transactions"
                    className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 
                               transition-colors text-sm font-medium"
                  >
                    View All
                  </Link>
                </CardHeader>
                <CardContent className="p-0 lg:p-0">
                  {isLoading ? (
                    <TableSkeleton />
                  ) : (
                    <TransactionsTable transactions={shown.slice(0, 10)} />
                  )}
                </CardContent>
              </Card>
            </section>
          </>
        )}

        {/* Modals */}
        <CreateAccountModal
          isOpen={isAccountModalOpen}
          onClose={() => setIsAccountModalOpen(false)}
        />
        <CreateTransactionModal
          isOpen={isTransactionModalOpen}
          onClose={() => setIsTransactionModalOpen(false)}
        />
      </PageTransition>
    </DashboardLayout>
  );
}
