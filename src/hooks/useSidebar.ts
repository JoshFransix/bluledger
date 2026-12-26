import { useCallback, useSyncExternalStore } from "react";

const KEY = "sidebarCollapsed";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const read = () => localStorage.getItem(KEY) === "true";

/** Remembered in the browser, because the layout is mounted again on every page. */
export function useSidebar() {
  const isCollapsed = useSyncExternalStore(subscribe, read, () => false);

  const toggle = useCallback(() => {
    localStorage.setItem(KEY, String(!read()));
    listeners.forEach((listener) => listener());
  }, []);

  return { isCollapsed, toggle };
}
