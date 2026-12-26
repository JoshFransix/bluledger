"use client";

import { Tooltip, type TooltipProps } from "@heroui/react";

interface HintProps {
  label: string;
  /** Keyboard shortcut, shown after the label. */
  keys?: string;
  placement?: TooltipProps["placement"];
  isDisabled?: boolean;
  children: React.ReactNode;
}

export function Hint({
  label,
  keys,
  placement = "bottom",
  isDisabled,
  children,
}: HintProps) {
  return (
    <Tooltip
      content={
        <span className="flex items-center gap-2">
          {label}
          {keys && (
            <kbd className="rounded bg-background/15 px-1.5 py-0.5 font-sans text-[11px]">
              {keys}
            </kbd>
          )}
        </span>
      }
      placement={placement}
      isDisabled={isDisabled}
      delay={250}
      closeDelay={0}
      offset={10}
      classNames={{
        content:
          "rounded-lg bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-lg",
      }}
    >
      {children}
    </Tooltip>
  );
}
