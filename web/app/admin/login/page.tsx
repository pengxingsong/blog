"use client";

import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError } from "@/lib/api";
import { login } from "@/lib/auth";

type LoginValues = { email: string; password: string };

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onFinish(values: LoginValues) {
    setError(null);
    setPending(true);
    try {
      await login(values.email.trim(), values.password);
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
    <Card title="管理登录" style={{ width: "100%", maxWidth: 400 }}>
      <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
        使用 seed 管理员账号登录
      </Typography.Paragraph>
      <Form
        layout="vertical"
        initialValues={{ email: "admin@example.com", password: "" }}
        onFinish={onFinish}
        requiredMark={false}
      >
        <Form.Item
          name="email"
          label="邮箱"
          rules={[
            { required: true, message: "请输入邮箱" },
            { type: "email", message: "邮箱格式不正确" },
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            autoComplete="username"
            placeholder="admin@example.com"
          />
        </Form.Item>
        <Form.Item
          name="password"
          label="密码"
          rules={[{ required: true, message: "请输入密码" }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            autoComplete="current-password"
            placeholder="密码"
          />
        </Form.Item>
        {error ? (
          <Alert
            type="error"
            showIcon
            message={error}
            style={{ marginBottom: 16 }}
          />
        ) : null}
        <Form.Item style={{ marginBottom: 0 }}>
          <Button type="primary" htmlType="submit" block loading={pending}>
            登录
          </Button>
        </Form.Item>
      </Form>
    </Card>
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
        background: "#f5f5f5",
        padding: 24,
      }}
    >
      <Suspense fallback={<Card loading style={{ width: 400 }} />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
