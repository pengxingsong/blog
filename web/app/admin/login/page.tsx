"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError } from "@/lib/api";
import { login } from "@/lib/auth";
import { adminFormStyles as s } from "@/components/admin/admin-form-styles";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await login(email.trim(), password);
      const next = searchParams.get("next");
      const target =
        next && next.startsWith("/admin") && !next.startsWith("/admin/login")
          ? next
          : "/admin";
      router.replace(target);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "登录失败",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      style={{
        ...s.form,
        width: "100%",
        maxWidth: "22rem",
        padding: "1.5rem",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        background: "var(--surface)",
      }}
    >
      <h1 style={{ ...s.title, marginBottom: "0.25rem" }}>管理登录</h1>
      <p style={{ ...s.muted, margin: "0 0 0.5rem" }}>
        使用 seed 管理员账号登录
      </p>
      <label style={s.label}>
        邮箱
        <input
          style={s.input}
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label style={s.label}>
        密码
        <input
          style={s.input}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {error ? <p style={s.error}>{error}</p> : null}
      <button type="submit" style={s.button} disabled={pending}>
        {pending ? "登录中…" : "登录"}
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
        color: "var(--text)",
        padding: "1.5rem",
      }}
    >
      <Suspense fallback={<p style={s.muted}>加载登录页…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
