"use client";

import { m, AnimatePresence } from "framer-motion";
import { Bell, PiggyBank, Receipt, TriangleAlert, X } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { cn, getRelativeTime } from "@/lib/utils";

const looks = {
  ENTRY: { icon: Receipt, color: "bg-primary/10 text-primary" },
  LOW_BALANCE: { icon: PiggyBank, color: "bg-warning/10 text-warning" },
  OVER_BUDGET: {
    icon: TriangleAlert,
    color: "bg-destructive/10 text-destructive",
  },
};

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const { notifications, unread, markRead, markAllRead } = useNotifications();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <m.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
          />
          <m.div
            key="panel"
            role="dialog"
            aria-label="Notifications"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-border bg-card shadow-2xl sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-border p-4">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Notifications</h2>
                {unread > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    {unread}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="rounded-lg p-2 transition-colors hover:bg-secondary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                  <Bell className="mb-3 h-16 w-16 text-muted-foreground opacity-50" />
                  <p className="text-sm text-muted-foreground">
                    Nothing to report
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Low balances, months over budget and entries from your team
                    show up here
                  </p>
                </div>
              ) : (
                <ul className="space-y-1 p-2">
                  {notifications.map((item) => {
                    const { icon: Icon, color } = looks[item.kind];
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => !item.read && markRead(item.id)}
                          className={cn(
                            "flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors",
                            item.read
                              ? "hover:bg-secondary/50"
                              : "bg-primary/5 hover:bg-primary/10"
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                              color
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2 text-sm font-medium">
                              {item.title}
                              {!item.read && (
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary">
                                  <span className="sr-only">Unread</span>
                                </span>
                              )}
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              {item.message}
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              {getRelativeTime(item.createdAt)}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
}
