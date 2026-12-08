"use client";

import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { App, Button, Space, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError, apiDelete, apiGet, type PostSummary } from "@/lib/api";

export default function AdminPostsPage() {
  const { message, modal } = App.useApp();
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPosts(await apiGet<PostSummary[]>("/api/admin/posts"));
    } catch (err) {
      message.error(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    void load();
  }, [load]);

  function handleDelete(record: PostSummary) {
    modal.confirm({
      title: "确认删除",
      content: `确定删除「${record.title}」？`,
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/api/admin/posts/${record.id}`);
          message.success("已删除");
          await load();
        } catch (err) {
          message.error(err instanceof ApiError ? err.message : "删除失败");
        }
      },
    });
  }

  const columns: ColumnsType<PostSummary> = [
    {
      title: "标题",
      dataIndex: "title",
      render: (_, record) => (
        <div>
          <div>{record.title}</div>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {record.slug}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 100,
      render: (status: string) =>
        status === "published" ? (
          <Tag color="success">已发布</Tag>
        ) : (
          <Tag>草稿</Tag>
        ),
    },
    {
      title: "分类",
      dataIndex: ["category", "name"],
      width: 120,
      render: (name?: string) => name ?? "—",
    },
    {
      title: "更新",
      dataIndex: "updatedAt",
      width: 180,
      render: (v: string) => new Date(v).toLocaleString("zh-CN"),
    },
    {
      title: "操作",
      key: "actions",
      width: 220,
      render: (_, record) => (
        <Space size="small">
          <Link href={`/admin/posts/${record.id}`}>
            <Button type="link" size="small" icon={<EditOutlined />}>
              编辑
            </Button>
          </Link>
          {record.status === "published" ? (
            <Link href={`/posts/${record.slug}`} target="_blank">
              <Button type="link" size="small">
                公开页
              </Button>
            </Link>
          ) : null}
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Space style={{ width: "100%", justifyContent: "space-between" }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          文章
        </Typography.Title>
        <Link href="/admin/posts/new">
          <Button type="primary" icon={<PlusOutlined />}>
            新建
          </Button>
        </Link>
      </Space>
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={posts}
        pagination={{ pageSize: 10 }}
      />
    </Space>
  );
}
