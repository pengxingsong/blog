"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ThemeSwitcher } from "@/components/theme-switcher";

export function Topbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");

  useEffect(() => {
    setQ(searchParams.get("q") ?? "");
  }, [searchParams]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = q.trim();
    const href = trimmed
      ? `/posts?q=${encodeURIComponent(trimmed)}`
      : "/posts";
    router.push(href);
  }

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: "1rem",
        padding: "0.85rem 1.25rem",
        borderBottom: "1px solid var(--border)",
        background: "var(--bg)",
        flexShrink: 0,
      }}
    >
      <form
        onSubmit={onSubmit}
        role="search"
        style={{
          flex: 1,
          display: "flex",
          gap: "0.5rem",
          maxWidth: "32rem",
        }}
      >
        <label htmlFor="site-search" className="sr-only">
          按标题搜索
        </label>
        <input
          id="site-search"
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜索文章标题…"
          style={{
            flex: 1,
            minWidth: 0,
            padding: "0.55rem 0.85rem",
            borderRadius: "calc(var(--radius) - 6px)",
            border: "1px solid var(--border)",
            background: "var(--surface)",
            color: "var(--text)",
            fontSize: "0.9375rem",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            cursor: "pointer",
            border: "none",
            borderRadius: "calc(var(--radius) - 6px)",
            padding: "0.55rem 1rem",
            background: "var(--accent)",
            color: "var(--bg)",
            fontWeight: 600,
            fontSize: "0.875rem",
          }}
        >
          搜索
        </button>
      </form>
      <ThemeSwitcher />
    </header>
  );
}
