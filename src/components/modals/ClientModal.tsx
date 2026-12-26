"use client";

import { useState, type FormEvent } from "react";
import { m } from "framer-motion";
import { X } from "lucide-react";
import { Button, Input } from "@heroui/react";
import { useClients } from "@/hooks/useClients";
import { errorMessage } from "@/lib/utils";
import type { Client } from "@/types/api";

interface ClientModalProps {
  /** Leave out to add a new one. */
  client?: Client;
  onClose: () => void;
}

/** Mount it to open it, inside AnimatePresence. */
export function ClientModal({ client, onClose }: ClientModalProps) {
  const { saveClient } = useClients();
  const [name, setName] = useState(client?.name ?? "");
  const [email, setEmail] = useState(client?.email ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      await saveClient({
        id: client?.id,
        name: name.trim(),
        email: email.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err, "The client could not be saved"));
      setIsSaving(false);
    }
  };

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-modal-title"
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className="relative w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border p-6">
          <h2 id="client-modal-title" className="text-xl font-semibold">
            {client ? "Edit client" : "New client"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 transition-colors hover:bg-secondary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <Input
            label="Name"
            variant="bordered"
            value={name}
            onValueChange={setName}
            maxLength={120}
            isRequired
            autoFocus
          />
          <Input
            type="email"
            label="Email"
            variant="bordered"
            value={email}
            onValueChange={setEmail}
            description="Optional"
          />
          <div className="flex gap-3 pt-2">
            <Button variant="bordered" className="flex-1" onPress={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              color="primary"
              className="flex-1"
              isLoading={isSaving}
              isDisabled={!name.trim()}
            >
              Save
            </Button>
          </div>
        </form>
      </div>
    </m.div>
  );
}
