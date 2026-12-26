"use client";

import { Select, SelectItem } from "@heroui/react";
import { useClients } from "@/hooks/useClients";

interface ClientSelectProps {
  value: string;
  onChange: (clientId: string) => void;
}

export function ClientSelect({ value, onChange }: ClientSelectProps) {
  const { clients } = useClients();
  const choices = clients.filter(
    ({ id, isActive }) => isActive || id === value
  );

  return (
    <Select
      label="Client"
      variant="bordered"
      placeholder="Who paid?"
      description={
        choices.length > 0 ? "Optional" : "Add clients on the Clients page"
      }
      isDisabled={choices.length === 0}
      items={choices}
      selectedKeys={value ? [value] : []}
      onSelectionChange={(keys) => onChange(String(Array.from(keys)[0] ?? ""))}
    >
      {({ id, name }) => <SelectItem key={id}>{name}</SelectItem>}
    </Select>
  );
}
