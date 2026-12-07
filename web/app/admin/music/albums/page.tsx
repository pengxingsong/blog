"use client";

import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import {
  App,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";

type Category = { id: string; name: string; slug: string };

type Album = {
  id: string;
  title: string;
  slug: string;
  artist: string;
  coverUrl: string | null;
  description: string | null;
  categoryId: string | null;
  releaseYear: number | null;
  sortOrder: number;
  enabled: boolean;
  published: boolean;
  category: Category | null;
  _count?: { tracks: number };
};

type FormValues = {
  title: string;
  slug: string;
  artist: string;
  coverUrl?: string;
  description?: string;
  categoryId?: string | null;
  releaseYear?: number | null;
  sortOrder?: number;
  enabled?: boolean;
  published?: boolean;
};

export default function AdminMusicAlbumsPage() {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [items, setItems] = useState<Album[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Album | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [albums, cats] = await Promise.all([
        apiGet<Album[]>("/api/admin/music/albums"),
        apiGet<Category[]>("/api/admin/music/categories"),
      ]);
      setItems(albums);
      setCategories(cats);
    } catch (err) {
      message.error(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      sortOrder: 0,
      enabled: true,
      published: true,
    });
    setOpen(true);
  }

  function openEdit(item: Album) {
    setEditing(item);
    form.setFieldsValue({
      title: item.title,
      slug: item.slug,
      artist: item.artist,
      coverUrl: item.coverUrl ?? undefined,
      description: item.description ?? undefined,
      categoryId: item.categoryId,
      releaseYear: item.releaseYear,
      sortOrder: item.sortOrder,
      enabled: item.enabled,
      published: item.published,
    });
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
    setEditing(null);
    form.resetFields();
  }

  async function onOk() {
    try {
      const values = await form.validateFields();
      const body = {
        title: values.title.trim(),
        slug: values.slug.trim(),
        artist: values.artist.trim(),
        coverUrl: values.coverUrl?.trim() || null,
        description: values.description?.trim() || null,
        categoryId: values.categoryId || null,
        releaseYear: values.releaseYear ?? null,
        sortOrder: values.sortOrder ?? 0,
        enabled: values.enabled ?? true,
        published: values.published ?? true,
      };
      setPending(true);
      if (editing) {
        await apiPatch(`/api/admin/music/albums/${editing.id}`, body);
        message.success("已更新");
      } else {
        await apiPost("/api/admin/music/albums", body);
        message.success("已新增");
      }
      closeModal();
      await load();
    } catch (err) {
      if (err && typeof err === "object" && "errorFields" in err) return;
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

  function handleDelete(item: Album) {
    modal.confirm({
      title: "确认删除",
      content: `确定删除专辑「${item.title}」及其曲目？`,
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/api/admin/music/albums/${item.id}`);
          message.success("已删除");
          await load();
        } catch (err) {
          message.error(err instanceof ApiError ? err.message : "删除失败");
        }
      },
    });
  }

  const columns: ColumnsType<Album> = [
    { title: "标题", dataIndex: "title" },
    { title: "艺人", dataIndex: "artist", width: 120 },
    {
      title: "分类",
      width: 120,
      render: (_, r) => r.category?.name ?? "—",
    },
    {
      title: "曲目",
      width: 80,
      render: (_, r) => r._count?.tracks ?? 0,
    },
    {
      title: "发布",
      width: 80,
      render: (_, r) => (r.published && r.enabled ? "是" : "否"),
    },
    {
      title: "操作",
      width: 200,
      render: (_, item) => (
        <Space>
          <Link href={`/admin/music/tracks?albumId=${item.id}`}>曲目</Link>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(item)}
          />
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(item)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Space
        style={{
          marginBottom: 16,
          width: "100%",
          justifyContent: "space-between",
        }}
      >
        <div>
          <Typography.Title level={4} style={{ margin: 0 }}>
            专辑管理
          </Typography.Title>
          <Typography.Text type="secondary">
            封面请填外链 URL；上传接口预留未启用
          </Typography.Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增专辑
        </Button>
      </Space>
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={items}
        pagination={false}
      />
      <Modal
        title={editing ? "编辑专辑" : "新增专辑"}
        open={open}
        onOk={() => void onOk()}
        onCancel={closeModal}
        confirmLoading={pending}
        width={640}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, message: "必填" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="slug"
            label="Slug"
            rules={[{ required: true, message: "必填" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="artist"
            label="艺人"
            rules={[{ required: true, message: "必填" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="categoryId" label="分类">
            <Select
              allowClear
              options={categories.map((c) => ({
                value: c.id,
                label: c.name,
              }))}
            />
          </Form.Item>
          <Form.Item name="coverUrl" label="封面 URL">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="description" label="简介">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Space size="large" wrap>
            <Form.Item name="releaseYear" label="发行年份">
              <InputNumber style={{ width: 140 }} />
            </Form.Item>
            <Form.Item name="sortOrder" label="排序">
              <InputNumber min={0} style={{ width: 120 }} />
            </Form.Item>
            <Form.Item name="published" label="发布" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="enabled" label="启用" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
