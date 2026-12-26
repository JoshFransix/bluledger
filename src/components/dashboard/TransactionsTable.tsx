"use client";

import { ArrowDownRight, ArrowLeftRight, ArrowUpRight } from "lucide-react";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { Transaction } from "@/types/api";

const looks = {
  INCOME: {
    icon: ArrowUpRight,
    color: "bg-success/10 text-success",
    amount: "text-success",
    sign: "+",
    fallback: "Income",
  },
  EXPENSE: {
    icon: ArrowDownRight,
    color: "bg-destructive/10 text-destructive",
    amount: "text-foreground",
    sign: "-",
    fallback: "Expense",
  },
  TRANSFER: {
    icon: ArrowLeftRight,
    color: "bg-primary/10 text-primary",
    amount: "text-muted-foreground",
    sign: "",
    fallback: "Transfer",
  },
};

const heading =
  "px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export function TransactionsTable({
  transactions,
}: {
  transactions: Transaction[];
}) {
  if (transactions.length === 0) {
    return (
      <p className="p-6 text-sm text-muted-foreground">
        No transactions in this period.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className={heading}>Transaction</th>
            <th className={heading}>Category</th>
            <th className={heading}>Account</th>
            <th className={heading}>Date</th>
            <th className={cn(heading, "text-right")}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const { fromAccount, toAccount, client } = transaction;
            const look = looks[transaction.type];
            return (
              <tr
                key={transaction.id}
                className="border-b border-border/50 transition-colors last:border-0 hover:bg-secondary/30"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                        look.color
                      )}
                    >
                      <look.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-medium">
                        {transaction.description || look.fallback}
                      </p>
                      {client && (
                        <p className="text-xs text-muted-foreground">
                          {client.name}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {transaction.category || "Uncategorized"}
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {[fromAccount?.name, toAccount?.name]
                    .filter(Boolean)
                    .join(" to ")}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                  {formatDate(transaction.date)}
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-6 py-4 text-right font-semibold",
                    look.amount
                  )}
                >
                  {look.sign}
                  {formatCurrency(Number(transaction.amount))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
