"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Button, Input, Select, SelectItem } from "@heroui/react";
import { Target, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Hint } from "@/components/ui/Hint";
import { useGoals } from "@/hooks/useGoals";
import { addMonths, goalFor, monthLabel, today } from "@/lib/finance";
import { errorMessage, formatCurrency } from "@/lib/utils";
import type { MonthlyGoal } from "@/types/api";

const toNumber = (value: string) => (value.trim() ? Number(value) : null);
const show = (value: string | null) =>
  value === null ? "Not set" : formatCurrency(Number(value));

export function GoalsPanel({ canEdit }: { canEdit: boolean }) {
  const { goals, isLoading, setGoal, removeGoal } = useGoals();
  const thisMonth = today().slice(0, 7);
  const current = goalFor(goals, thisMonth);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Targets and budget
          </CardTitle>
          <CardDescription>
            What you aim to earn and spend each month. They hold from the month
            you choose until you set new ones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isLoading && (
            <GoalForm
              key={`${current?.month} ${current?.revenueTarget} ${current?.expenseBudget}`}
              current={current}
              thisMonth={thisMonth}
              canEdit={canEdit}
              onSave={setGoal}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          {goals.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing set yet. The charts show a target and a budget line once
              you add them.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {[...goals].reverse().map((goal) => (
                <li
                  key={goal.month}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">
                      From {monthLabel(goal.month, true)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Target {show(goal.revenueTarget)}, budget{" "}
                      {show(goal.expenseBudget)}
                    </p>
                  </div>
                  {canEdit && (
                    <Hint label="Remove">
                      <button
                        type="button"
                        aria-label={`Remove goals from ${monthLabel(goal.month, true)}`}
                        onClick={() => removeGoal(goal.month)}
                        className="rounded-lg p-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </Hint>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface GoalFormProps {
  current: MonthlyGoal | null;
  thisMonth: string;
  canEdit: boolean;
  onSave: ReturnType<typeof useGoals>["setGoal"];
}

function GoalForm({ current, thisMonth, canEdit, onSave }: GoalFormProps) {
  const [month, setMonth] = useState(thisMonth);
  const [target, setTarget] = useState(current?.revenueTarget ?? "");
  const [budget, setBudget] = useState(current?.expenseBudget ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const months = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const id = addMonths(thisMonth, 6 - i);
        return { id, label: monthLabel(id, true) };
      }),
    [thisMonth]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      await onSave({
        month,
        revenueTarget: toNumber(target),
        expenseBudget: toNumber(budget),
      });
    } catch (err) {
      setError(errorMessage(err, "The goals could not be saved"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <Select
        label="From"
        variant="bordered"
        items={months}
        selectedKeys={[month]}
        disallowEmptySelection
        isDisabled={!canEdit}
        onSelectionChange={(keys) => setMonth(String(Array.from(keys)[0]))}
      >
        {({ id, label }) => <SelectItem key={id}>{label}</SelectItem>}
      </Select>
      <Input
        type="number"
        min="0"
        step="0.01"
        label="Revenue target per month"
        variant="bordered"
        startContent={<span className="text-sm text-muted-foreground">$</span>}
        value={target}
        onValueChange={setTarget}
        isDisabled={!canEdit}
      />
      <Input
        type="number"
        min="0"
        step="0.01"
        label="Expense budget per month"
        variant="bordered"
        startContent={<span className="text-sm text-muted-foreground">$</span>}
        value={budget}
        onValueChange={setBudget}
        isDisabled={!canEdit}
      />
      <Button
        type="submit"
        color="primary"
        isLoading={isSaving}
        isDisabled={!canEdit || (!target.trim() && !budget.trim())}
      >
        Save
      </Button>
    </form>
  );
}
