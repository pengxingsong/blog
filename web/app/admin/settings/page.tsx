"use client";

import { App, Button, Form, Input, Select, Space, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
import { THEMES, type ThemeId } from "@/lib/theme";
import { ApiError, apiGet, apiPatch, type SiteSettings } from "@/lib/api";

const THEME_LABELS: Record<ThemeId, string> = {
  "tinglizhi-dark": "暗色（tinglizhi-dark）",
  light: "浅色（light）",
};

type FormValues = {
  siteName: string;
  description?: string;
  defaultTheme: ThemeId;
};

export default function AdminSettingsPage() {
  const { message } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const settings = await apiGet<SiteSettings>("/api/settings");
        if (cancelled) return;
        form.setFieldsValue({
          siteName: settings.siteName,
          description: settings.description ?? "",
          defaultTheme: THEMES.includes(settings.defaultTheme as ThemeId)
            ? (settings.defaultTheme as ThemeId)
            : "tinglizhi-dark",
        });
        setReady(true);
      } catch (err) {
        if (!cancelled) {
          message.error(err instanceof Error ? err.message : "加载失败");
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [form, message]);

  async function onFinish(values: FormValues) {
    setPending(true);
    try {
      const updated = await apiPatch<SiteSettings>("/api/admin/settings", {
        siteName: values.siteName.trim(),
        description: values.description?.trim() ?? "",
        defaultTheme: values.defaultTheme,
      });
      form.setFieldsValue({
        siteName: updated.siteName,
        description: updated.description ?? "",
        defaultTheme: THEMES.includes(updated.defaultTheme as ThemeId)
          ? (updated.defaultTheme as ThemeId)
          : values.defaultTheme,
      });
      message.success("已保存");
    } catch (err) {
      message.error(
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

  if (!ready) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Space orientation="vertical" size="large" style={{ width: "100%" }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        站点设置
      </Typography.Title>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        style={{ maxWidth: 480 }}
      >
        <Form.Item
          name="siteName"
          label="站点名称"
          rules={[{ required: true, message: "请输入站点名称" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={4} />
        </Form.Item>
        <Form.Item
          name="defaultTheme"
          label="默认主题（前台访客）"
          rules={[{ required: true }]}
        >
          <Select
            options={THEMES.map((id) => ({
              value: id,
              label: THEME_LABELS[id],
            }))}
          />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={pending}>
            保存设置
          </Button>
        </Form.Item>
      </Form>
    </Space>
  );
}
