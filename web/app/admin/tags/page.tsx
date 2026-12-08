"use client";

import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { App, Button, Form, Input, Modal, Space, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useCallback, useEffect, useState } from "react";
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";

type Tag = { id: string; name: string; slug: string };

export default function AdminTagsPage() {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<{ name: string; slug: string }>();
  const [items, setItems] = useState<Tag[]>([]);
  const [editing, setEditing] = useState<Tag | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await apiGet<Tag[]>("/api/tags"));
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
    setOpen(true);
  }

  function openEdit(item: Tag) {
    setEditing(item);
    form.setFieldsValue({ name: item.name, slug: item.slug });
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
      setPending(true);
      if (editing) {
        await apiPatch(`/api/admin/tags/${editing.id}`, {
          name: values.name.trim(),
          slug: values.slug.trim(),
        });
        message.success("已更新");
      } else {
        await apiPost("/api/admin/tags", {
          name: values.name.trim(),
          slug: values.slug.trim(),
        });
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

  function handleDelete(item: Tag) {
    modal.confirm({
      title: "确认删除",
      content: `确定删除标签「${item.name}」？`,
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/api/admin/tags/${item.id}`);
          if (editing?.id === item.id) closeModal();
          message.success("已删除");
          await load();
        } catch (err) {
          message.error(err instanceof ApiError ? err.message : "删除失败");
        }
      },
    });
  }

  const columns: ColumnsType<Tag> = [
    { title: "名称", dataIndex: "name" },
    { title: "Slug", dataIndex: "slug" },
    {
      title: "操作",
      key: "actions",
      width: 180,
      render: (_, item) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(item)}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(item)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Space orientation="vertical" size="large" style={{ width: "100%" }}>
      <Space style={{ width: "100%", justifyContent: "space-between" }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          标签
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增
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
        title={editing ? "编辑标签" : "新增标签"}
        open={open}
        onOk={() => void onOk()}
        onCancel={closeModal}
        confirmLoading={pending}
        destroyOnClose
        okText={editing ? "更新" : "新增"}
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Form.Item
            name="name"
            label="名称"
            rules={[{ required: true, message: "请输入名称" }]}
          >
            <Input placeholder="名称" />
          </Form.Item>
          <Form.Item
            name="slug"
            label="Slug"
            rules={[{ required: true, message: "请输入 slug" }]}
          >
            <Input placeholder="Slug" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
