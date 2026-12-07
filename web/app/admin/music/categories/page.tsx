"use client";

import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import {
  App,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Space,
  Switch,
  Table,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useCallback, useEffect, useState } from "react";
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";

type Category = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  enabled: boolean;
};

type FormValues = {
  name: string;
  slug: string;
  sortOrder?: number;
  enabled?: boolean;
};

export default function AdminMusicCategoriesPage() {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [items, setItems] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await apiGet<Category[]>("/api/admin/music/categories"));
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
    form.setFieldsValue({ sortOrder: 0, enabled: true });
    setOpen(true);
  }

  function openEdit(item: Category) {
    setEditing(item);
    form.setFieldsValue(item);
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
        name: values.name.trim(),
        slug: values.slug.trim(),
        sortOrder: values.sortOrder ?? 0,
        enabled: values.enabled ?? true,
      };
      setPending(true);
      if (editing) {
        await apiPatch(`/api/admin/music/categories/${editing.id}`, body);
        message.success("已更新");
      } else {
        await apiPost("/api/admin/music/categories", body);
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

  function handleDelete(item: Category) {
    modal.confirm({
      title: "确认删除",
      content: `确定删除分类「${item.name}」？`,
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/api/admin/music/categories/${item.id}`);
          message.success("已删除");
          await load();
        } catch (err) {
          message.error(err instanceof ApiError ? err.message : "删除失败");
        }
      },
    });
  }

  const columns: ColumnsType<Category> = [
    { title: "名称", dataIndex: "name" },
    { title: "Slug", dataIndex: "slug" },
    { title: "排序", dataIndex: "sortOrder", width: 80 },
    {
      title: "启用",
      dataIndex: "enabled",
      width: 80,
      render: (v: boolean) => (v ? "是" : "否"),
    },
    {
      title: "操作",
      width: 160,
      render: (_, item) => (
        <Space>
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
      <Space style={{ marginBottom: 16, width: "100%", justifyContent: "space-between" }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          音乐分类
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增分类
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
        title={editing ? "编辑分类" : "新增分类"}
        open={open}
        onOk={() => void onOk()}
        onCancel={closeModal}
        confirmLoading={pending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="名称"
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
          <Form.Item name="sortOrder" label="排序">
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
