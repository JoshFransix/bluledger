import { apiClient } from "@/lib/api-client";
import type { Client, SaveClientDto } from "@/types/api";

export const clientService = {
  getAll: () => apiClient.get<Client[]>("/clients").then(({ data }) => data),
  create: (client: SaveClientDto) =>
    apiClient.post<Client>("/clients", client).then(({ data }) => data),
  update: (id: string, client: Partial<SaveClientDto>) =>
    apiClient.patch<Client>(`/clients/${id}`, client).then(({ data }) => data),
  delete: (id: string) => apiClient.delete(`/clients/${id}`),
};
