import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientService } from "@/services/client.service";
import { organizationService } from "@/services/organization.service";
import type { Client, SaveClientDto } from "@/types/api";

const none: Client[] = [];

export function useClients() {
  const queryClient = useQueryClient();
  const orgId = organizationService.getCurrentOrgId();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["clients"] }),
      queryClient.invalidateQueries({ queryKey: ["transactions"] }),
    ]);

  const { data: clients = none, isLoading } = useQuery({
    queryKey: ["clients", orgId],
    queryFn: clientService.getAll,
    enabled: !!orgId,
  });

  const save = useMutation({
    mutationFn: ({ id, ...client }: SaveClientDto & { id?: string }) =>
      id ? clientService.update(id, client) : clientService.create(client),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: clientService.delete,
    onSuccess: refresh,
  });

  return {
    clients,
    isLoading,
    saveClient: save.mutateAsync,
    deleteClient: remove.mutateAsync,
  };
}
