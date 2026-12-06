"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";
import { THEMES, type ThemeId } from "@/lib/theme";
import {
  ApiError,
  apiGet,
  apiPatch,
  type SiteSettings,
} from "@/lib/api";

const THEME_LABELS: Record<ThemeId, string> = {
  "tinglizhi-dark": "暗色（tinglizhi-dark）",
  light: "浅色（light）",
};

export default function AdminSettingsPage() {
  const [siteName, setSiteName] = useState("");
  const [description, setDescription] = useState("");
  const [defaultTheme, setDefaultTheme] = useState<ThemeId>("tinglizhi-dark");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const settings = await apiGet<SiteSettings>("/api/settings");
        if (cancelled) return;
        setSiteName(settings.siteName);
        setDescription(settings.description ?? "");
        setDefaultTheme(
          THEMES.includes(settings.defaultTheme as ThemeId)
            ? (settings.defaultTheme as ThemeId)
            : "tinglizhi-dark",
        );
        setReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "加载失败");
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await apiPatch<SiteSettings>("/api/admin/settings", {
        siteName: siteName.trim(),
        description: description.trim(),
        defaultTheme,
      });
      setSiteName(updated.siteName);
      setDescription(updated.description ?? "");
      setDefaultTheme(
        THEMES.includes(updated.defaultTheme as ThemeId)
          ? (updated.defaultTheme as ThemeId)
          : defaultTheme,
      );
      setMessage("已保存");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "保存失败",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div style={s.page}>
      <h1 style={s.title}>站点设置</h1>
      {!ready ? <p style={s.muted}>加载中…</p> : null}
      {ready ? (
        <form onSubmit={onSubmit} style={s.form}>
          <label style={s.label}>
            站点名称
            <input
              style={s.input}
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              required
            />
          </label>
          <label style={s.label}>
            描述
            <textarea
              style={{ ...s.textarea, minHeight: "5rem" }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label style={s.label}>
            默认主题
            <select
              style={s.input}
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value as ThemeId)}
            >
              {THEMES.map((id) => (
                <option key={id} value={id}>
                  {THEME_LABELS[id]}
                </option>
              ))}
            </select>
          </label>
          {error ? <p style={s.error}>{error}</p> : null}
          {message ? <p style={s.muted}>{message}</p> : null}
          <button type="submit" style={s.button} disabled={pending}>
            {pending ? "保存中…" : "保存设置"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
