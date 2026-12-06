"use client";

import { THEMES, type ThemeId } from "@/lib/theme";
import { useTheme } from "@/components/theme-provider";

const LABELS: Record<ThemeId, string> = {
  "tinglizhi-dark": "暗色",
  light: "浅色",
};

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      style={{
        display: "inline-flex",
        gap: "0.5rem",
        padding: "0.25rem",
        borderRadius: "var(--radius)",
        border: "1px solid var(--border)",
        background: "var(--surface)",
      }}
      role="group"
      aria-label="主题切换"
    >
      {THEMES.map((id) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            style={{
              cursor: "pointer",
              border: "none",
              borderRadius: "calc(var(--radius) - 4px)",
              padding: "0.4rem 0.85rem",
              fontSize: "0.875rem",
              background: active ? "var(--accent)" : "transparent",
              color: active ? "var(--bg)" : "var(--text)",
            }}
          >
            {LABELS[id]}
          </button>
        );
      })}
    </div>
  );
}
