"use client";

import { type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { Hint } from "./Hint";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const toggle = ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = isDark ? "light" : "dark";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !("startViewTransition" in document)) {
      setTheme(next);
      return;
    }

    const box = currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      // next-themes sets the class in an effect, which can land a frame late.
      root.classList.remove("light", "dark");
      root.classList.add(next);
    });
    transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${reach}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        )
      )
      .catch(() => {});
  };

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  const Icon = isDark ? Moon : Sun;

  return (
    <Hint label={label}>
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground
                   transition-colors hover:bg-secondary hover:text-foreground"
      >
        <Icon className="h-5 w-5" />
      </button>
    </Hint>
  );
}
