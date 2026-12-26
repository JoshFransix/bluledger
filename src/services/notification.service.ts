import { apiClient } from "@/lib/api-client";
import type { NotificationList } from "@/types/api";

export const notificationService = {
  getAll: () =>
    apiClient.get<NotificationList>("/notifications").then(({ data }) => data),
  markRead: (id?: string) =>
    apiClient.post(id ? `/notifications/${id}/read` : "/notifications/read"),
};
