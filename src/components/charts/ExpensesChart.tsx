"use client";

import { useTheme } from "next-themes";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { formatShortCurrency } from "@/lib/utils";
import type { MonthPoint } from "@/lib/finance";

interface ExpensesChartProps {
  data: Pick<MonthPoint, "month" | "expenses" | "budget">[];
}

export function ExpensesChart({ data }: ExpensesChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const hasBudget = data.some(({ budget }) => budget !== null);

  const colors = {
    expenses: "#3B82F6",
    overBudget: "#EF4444",
    budget: "#F59E0B",
    grid: isDark ? "rgba(148, 163, 184, 0.1)" : "rgba(148, 163, 184, 0.2)",
    text: isDark ? "#94A3B8" : "#64748B",
    tooltipBg: isDark ? "#1E293B" : "#FFFFFF",
    tooltipBorder: isDark ? "#334155" : "#E2E8F0",
  };

  return (
    <div className="w-full h-[300px] lg:h-[350px] print:h-[350px]">
      <ResponsiveContainer width="100%" height="100%" debounce={120}>
        <BarChart
          key={String(hasBudget)}
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          barGap={4}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={colors.grid}
            vertical={false}
          />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.text, fontSize: 12 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.text, fontSize: 12 }}
            tickFormatter={formatShortCurrency}
            dx={-10}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: colors.tooltipBg,
              border: `1px solid ${colors.tooltipBorder}`,
              borderRadius: "12px",
              boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
            }}
            labelStyle={{
              color: colors.text,
              fontWeight: 600,
              marginBottom: 4,
            }}
            formatter={(
              value: number | undefined,
              name: string | undefined
            ) => [
              `$${(value || 0).toLocaleString()}`,
              name === "expenses" ? "Expenses" : "Budget",
            ]}
            cursor={{
              fill: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
            }}
          />
          <Legend
            verticalAlign="top"
            height={36}
            formatter={(value) => (
              <span style={{ color: colors.text, fontSize: 12 }}>
                {value === "expenses" ? "Expenses" : "Budget"}
              </span>
            )}
          />
          {hasBudget && (
            <Bar
              dataKey="budget"
              fill={colors.budget}
              fillOpacity={0.5}
              radius={[4, 4, 0, 0]}
              animationDuration={700}
              animationEasing="ease-out"
            />
          )}
          <Bar
            dataKey="expenses"
            fill={colors.expenses}
            radius={[4, 4, 0, 0]}
            animationDuration={700}
            animationEasing="ease-out"
          >
            {data.map((entry, index) => (
              <Cell
                key={`expenses-${index}`}
                fill={
                  entry.budget !== null && entry.expenses > entry.budget
                    ? colors.overBudget
                    : colors.expenses
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
