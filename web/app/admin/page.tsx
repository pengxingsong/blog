"use client";

import {
  EditOutlined,
  FileAddOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { Alert, Button, Card, Col, Row, Space, Spin, Statistic, Typography } from "antd";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiGet, type PostSummary, type SiteSettings } from "@/lib/api";

export default function AdminDashboardPage() {
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [adminPosts, site] = await Promise.all([
          apiGet<PostSummary[]>("/api/admin/posts"),
          apiGet<SiteSettings>("/api/settings"),
        ]);
        if (!cancelled) {
          setPosts(adminPosts);
          setSettings(site);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "加载失败");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const published = posts?.filter((p) => p.status === "published").length ?? 0;
  const drafts = posts?.filter((p) => p.status === "draft").length ?? 0;

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 48 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        仪表盘
      </Typography.Title>
      {error ? <Alert type="error" showIcon message={error} /> : null}
      <Typography.Text type="secondary">
        站点：{settings?.siteName ?? "—"}
      </Typography.Text>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="文章总数" value={posts?.length ?? 0} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="已发布" value={published} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="草稿" value={drafts} />
          </Card>
        </Col>
      </Row>
      <Space wrap>
        <Link href="/admin/posts/new">
          <Button type="primary" icon={<FileAddOutlined />}>
            新建文章
          </Button>
        </Link>
        <Link href="/admin/posts">
          <Button icon={<EditOutlined />}>管理文章</Button>
        </Link>
        <Link href="/admin/settings">
          <Button icon={<SettingOutlined />}>站点设置</Button>
        </Link>
      </Space>
    </Space>
  );
}
