import type { MonthlyGoal, Transaction } from "@/types/api";

/** Both ends are included. Days are written YYYY-MM-DD. */
export interface DateRange {
  from: string;
  to: string;
}

export interface MonthPoint {
  month: string;
  revenue: number;
  expenses: number;
  net: number;
  target: number | null;
  budget: number | null;
}

/** A chart needs a few points to say anything, whatever the chosen period. */
const FEWEST_MONTHS = 6;

const twoDigits = (value: number) => String(value).padStart(2, "0");

export const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;
};

// Days are counted in UTC so that a clock change never adds or loses one.
const toTime = (day: string) => Date.parse(`${day}T00:00:00Z`);
const toDay = (time: number) => new Date(time).toISOString().slice(0, 10);
const DAY_MS = 86_400_000;

export const addDays = (day: string, count: number) =>
  toDay(toTime(day) + count * DAY_MS);

export function addMonths(month: string, count: number) {
  const [year, number] = month.split("-").map(Number);
  return toDay(Date.UTC(year, number - 1 + count)).slice(0, 7);
}

export const daysIn = ({ from, to }: DateRange) =>
  Math.round((toTime(to) - toTime(from)) / DAY_MS) + 1;

/** The same number of days, ending just before the range starts. */
export const rangeBefore = (range: DateRange): DateRange => ({
  from: addDays(range.from, -daysIn(range)),
  to: addDays(range.from, -1),
});

const dayOf = (transaction: Transaction) => transaction.date.slice(0, 10);

export const within = (transactions: Transaction[], { from, to }: DateRange) =>
  transactions.filter((transaction) => {
    const day = dayOf(transaction);
    return day >= from && day <= to;
  });

export const forAccount = (
  transactions: Transaction[],
  accountId: string | null
) =>
  accountId
    ? transactions.filter(
        ({ fromAccountId, toAccountId }) =>
          fromAccountId === accountId || toAccountId === accountId
      )
    : transactions;

export function totals(transactions: Transaction[]) {
  let revenue = 0;
  let expenses = 0;
  const clients = new Set<string>();
  for (const { type, amount, clientId } of transactions) {
    if (type === "INCOME") {
      revenue += Number(amount);
      if (clientId) clients.add(clientId);
    } else if (type === "EXPENSE") {
      expenses += Number(amount);
    }
  }
  return {
    revenue,
    expenses,
    profit: revenue - expenses,
    clients: clients.size,
  };
}

/** Null when there is nothing earlier to compare with. */
export const percentChange = (now: number, before: number) =>
  before === 0 ? null : ((now - before) / Math.abs(before)) * 100;

/** A goal holds from its month until a later one replaces it. */
export const goalFor = (goals: MonthlyGoal[], month: string) =>
  goals
    .filter((goal) => goal.month <= month)
    .reduce<MonthlyGoal | null>(
      (latest, goal) => (latest && latest.month > goal.month ? latest : goal),
      null
    );

const toAmount = (value: string | null | undefined) =>
  value == null ? null : Number(value);

export const monthLabel = (month: string, withYear = false) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });

/** Whole months covering the range, without the empty ones before the first entry. */
export function byMonth(
  transactions: Transaction[],
  range: DateRange,
  goals: MonthlyGoal[]
): MonthPoint[] {
  const last = range.to.slice(0, 7);
  const first = transactions.reduce(
    (earliest, transaction) =>
      dayOf(transaction) < earliest ? dayOf(transaction) : earliest,
    range.to
  );
  const wanted = range.from > first ? range.from : first;
  const fewest = addMonths(last, 1 - FEWEST_MONTHS);
  const start = wanted.slice(0, 7) < fewest ? wanted.slice(0, 7) : fewest;

  const perMonth = new Map<string, Transaction[]>();
  for (const transaction of transactions) {
    if (dayOf(transaction) > range.to) continue;
    const month = dayOf(transaction).slice(0, 7);
    perMonth.set(month, [...(perMonth.get(month) ?? []), transaction]);
  }

  const months: string[] = [];
  for (let month = start; month <= last; month = addMonths(month, 1)) {
    months.push(month);
  }
  const withYear = months.length > 12;

  return months.map((month) => {
    const { revenue, expenses, profit } = totals(perMonth.get(month) ?? []);
    const goal = goalFor(goals, month);
    return {
      month: monthLabel(month, withYear),
      revenue,
      expenses,
      net: profit,
      target: toAmount(goal?.revenueTarget),
      budget: toAmount(goal?.expenseBudget),
    };
  });
}
