"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Button } from "@heroui/react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { ClientModal } from "@/components/modals/ClientModal";
import { ConfirmationModal } from "@/components/modals/ConfirmationModal";
import { PageTransition } from "@/components/PageTransition";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Hint } from "@/components/ui/Hint";
import { PageHeader } from "@/components/ui/PageHeader";
import { useClients } from "@/hooks/useClients";
import { useOrganizations } from "@/hooks/useOrganizations";
import { useTransactions } from "@/hooks/useTransactions";
import { cn, errorMessage, formatCurrency, formatDate } from "@/lib/utils";
import type { Client } from "@/types/api";

const heading =
  "px-2 py-3 text-xs first:pl-4 sm:px-6 sm:first:pl-6 font-semibold uppercase tracking-wider text-muted-foreground";
const iconButton =
  "rounded-lg p-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

export default function ClientsPage() {
  const { clients, isLoading, saveClient, deleteClient } = useClients();
  const { transactions } = useTransactions();
  const { currentOrg } = useOrganizations();
  const canEdit = currentOrg?.role !== "viewer";

  const [editing, setEditing] = useState<Client | "new" | null>(null);
  const [deleting, setDeleting] = useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const payments = useMemo(() => {
    const byClient = new Map<string, { total: number; last: string }>();
    for (const { clientId, amount, date } of transactions) {
      if (!clientId) continue;
      const { total, last } = byClient.get(clientId) ?? { total: 0, last: "" };
      byClient.set(clientId, {
        total: total + Number(amount),
        last: date > last ? date : last,
      });
    }
    return byClient;
  }, [transactions]);

  const toggleActive = async ({ id, isActive }: Client) => {
    setError(null);
    try {
      await saveClient({ id, isActive: !isActive });
    } catch (err) {
      setError(errorMessage(err, "The client could not be updated"));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setError(null);
    setIsDeleting(true);
    try {
      await deleteClient(deleting.id);
    } catch (err) {
      setError(errorMessage(err, "The client could not be deleted"));
    } finally {
      setIsDeleting(false);
      setDeleting(null);
    }
  };

  return (
    <DashboardLayout title="Clients">
      <PageTransition>
        <PageHeader
          title="Clients"
          description="The people and companies that pay you"
        >
          {canEdit && (
            <Button
              color="primary"
              startContent={<Plus className="h-4 w-4" />}
              onPress={() => setEditing("new")}
            >
              New Client
            </Button>
          )}
        </PageHeader>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        <Card>
          {isLoading ? (
            <div className="space-y-3 p-6">
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="h-14 animate-pulse rounded-lg bg-secondary/50"
                />
              ))}
            </div>
          ) : clients.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No clients yet"
              description="Add a client, then choose them when you record income to see who pays you and how much."
              action={
                canEdit
                  ? { label: "New Client", onClick: () => setEditing("new") }
                  : undefined
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full sm:min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className={heading}>Client</th>
                    <th className={cn(heading, "hidden sm:table-cell")}>
                      Last payment
                    </th>
                    <th className={heading}>Status</th>
                    <th className={cn(heading, "text-right")}>Received</th>
                    {canEdit && (
                      <th className={heading}>
                        <span className="sr-only">Actions</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => {
                    const paid = payments.get(client.id);
                    return (
                      <tr
                        key={client.id}
                        className="border-b border-border/50 transition-colors last:border-0 hover:bg-secondary/30"
                      >
                        <td className="py-4 pl-4 pr-2 sm:px-6">
                          <p className="font-medium">{client.name}</p>
                          <p className="hidden text-xs text-muted-foreground sm:block">
                            {client.email}
                          </p>
                        </td>
                        <td className="hidden px-6 py-4 text-muted-foreground sm:table-cell">
                          {paid ? formatDate(paid.last) : "None yet"}
                        </td>
                        <td className="px-2 py-4 sm:px-6">
                          <Hint
                            label={client.isActive ? "Deactivate" : "Activate"}
                            isDisabled={!canEdit}
                          >
                            <button
                              type="button"
                              disabled={!canEdit}
                              onClick={() => toggleActive(client)}
                              className={cn(
                                "rounded-full px-2.5 py-1 text-xs font-medium",
                                client.isActive
                                  ? "bg-success/10 text-success"
                                  : "bg-secondary text-muted-foreground"
                              )}
                            >
                              {client.isActive ? "Active" : "Inactive"}
                            </button>
                          </Hint>
                        </td>
                        <td className="px-2 py-4 text-right font-semibold sm:px-6">
                          {formatCurrency(paid?.total ?? 0)}
                        </td>
                        {canEdit && (
                          <td className="px-2 py-4 sm:px-6">
                            <div className="flex justify-end gap-1">
                              <Hint label="Edit">
                                <button
                                  type="button"
                                  aria-label={`Edit ${client.name}`}
                                  onClick={() => setEditing(client)}
                                  className={iconButton}
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                              </Hint>
                              {!paid && (
                                <Hint label="Delete">
                                  <button
                                    type="button"
                                    aria-label={`Delete ${client.name}`}
                                    onClick={() => setDeleting(client)}
                                    className={iconButton}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </Hint>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <AnimatePresence>
          {editing && (
            <ClientModal
              client={editing === "new" ? undefined : editing}
              onClose={() => setEditing(null)}
            />
          )}
        </AnimatePresence>
        <ConfirmationModal
          isOpen={!!deleting}
          title="Delete client"
          message={`Delete ${deleting?.name ?? "this client"}? This cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          isDangerous
          isLoading={isDeleting}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      </PageTransition>
    </DashboardLayout>
  );
}
