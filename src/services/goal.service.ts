import { apiClient } from "@/lib/api-client";
import type { MonthlyGoal, SetGoalDto } from "@/types/api";

export const goalService = {
  getAll: () => apiClient.get<MonthlyGoal[]>("/goals").then(({ data }) => data),
  set: (month: string, goal: SetGoalDto) =>
    apiClient
      .put<MonthlyGoal>(`/goals/${month}`, goal)
      .then(({ data }) => data),
  delete: (month: string) => apiClient.delete(`/goals/${month}`),
};
