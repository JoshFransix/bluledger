import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "@/services/notification.service";
import { organizationService } from "@/services/organization.service";
import type { AppNotification } from "@/types/api";

const none: AppNotification[] = [];

export function useNotifications() {
  const queryClient = useQueryClient();
  const orgId = organizationService.getCurrentOrgId();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", orgId],
    queryFn: notificationService.getAll,
    enabled: !!orgId,
    refetchInterval: 60_000,
  });

  const read = useMutation({
    mutationFn: notificationService.markRead,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return {
    notifications: data?.items ?? none,
    unread: data?.unread ?? 0,
    isLoading,
    markRead: (id: string) => read.mutate(id),
    markAllRead: () => read.mutate(undefined),
  };
}
