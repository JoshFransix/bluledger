import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { goalService } from "@/services/goal.service";
import { organizationService } from "@/services/organization.service";
import type { MonthlyGoal, SetGoalDto } from "@/types/api";

const none: MonthlyGoal[] = [];

export function useGoals() {
  const queryClient = useQueryClient();
  const orgId = organizationService.getCurrentOrgId();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["goals"] });

  const { data: goals = none, isLoading } = useQuery({
    queryKey: ["goals", orgId],
    queryFn: goalService.getAll,
    enabled: !!orgId,
  });

  const set = useMutation({
    mutationFn: ({ month, ...goal }: SetGoalDto & { month: string }) =>
      goalService.set(month, goal),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: goalService.delete,
    onSuccess: refresh,
  });

  return {
    goals,
    isLoading,
    setGoal: set.mutateAsync,
    removeGoal: remove.mutateAsync,
  };
}
