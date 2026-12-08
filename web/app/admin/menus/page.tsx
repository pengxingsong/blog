"use client";

import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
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
  Tree,
  Typography,
} from "antd";
import type { DataNode } from "antd/es/tree";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";

type MenuNode = {
  id: string;
  title: string;
  href: string | null;
  parentId: string | null;
  sortOrder: number;
  enabled: boolean;
  children: MenuNode[];
};

type FormValues = {
  title: string;
  href?: string;
  parentId?: string | null;
  sortOrder?: number;
  enabled?: boolean;
};

function flatten(
  nodes: MenuNode[],
  acc: MenuNode[] = [],
): MenuNode[] {
  for (const n of nodes) {
    acc.push(n);
    if (n.children?.length) flatten(n.children, acc);
  }
  return acc;
}

function toTreeData(nodes: MenuNode[]): DataNode[] {
  return nodes.map((n) => ({
    key: n.id,
    title: (
      <Space size="small">
        <span>{n.title}</span>
        {!n.enabled ? (
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            停用
          </Typography.Text>
        ) : null}
        {n.href ? (
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {n.href}
          </Typography.Text>
        ) : (
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            无链接
          </Typography.Text>
        )}
      </Space>
    ),
    children: n.children?.length ? toTreeData(n.children) : undefined,
  }));
}

export default function AdminMenusPage() {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [tree, setTree] = useState<MenuNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MenuNode | null>(null);
  const [pending, setPending] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const flat = useMemo(() => flatten(tree), [tree]);
  const selected = flat.find((n) => n.id === selectedId) ?? null;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTree(await apiGet<MenuNode[]>("/api/admin/menus"));
    } catch (err) {
      message.error(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate(parentId?: string | null) {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      title: "",
      href: "",
      parentId: parentId ?? null,
      sortOrder: 0,
      enabled: true,
    });
    setOpen(true);
  }

  function openEdit(node: MenuNode) {
    setEditing(node);
    form.setFieldsValue({
      title: node.title,
      href: node.href ?? "",
      parentId: node.parentId,
      sortOrder: node.sortOrder,
      enabled: node.enabled,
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
      setPending(true);
      const body = {
        title: values.title.trim(),
        href: values.href?.trim() || null,
        parentId: values.parentId || null,
        sortOrder: values.sortOrder ?? 0,
        enabled: values.enabled ?? true,
      };
      if (editing) {
        await apiPatch(`/api/admin/menus/${editing.id}`, body);
        message.success("已更新");
      } else {
        await apiPost("/api/admin/menus", body);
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

  function handleDelete(node: MenuNode) {
    modal.confirm({
      title: "确认删除",
      content: `确定删除菜单「${node.title}」？有子节点时无法删除。`,
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/api/admin/menus/${node.id}`);
          if (selectedId === node.id) setSelectedId(null);
          message.success("已删除");
          await load();
        } catch (err) {
          message.error(err instanceof ApiError ? err.message : "删除失败");
        }
      },
    });
  }

  const parentOptions = flat
    .filter((n) => !editing || n.id !== editing.id)
    .map((n) => ({ value: n.id, label: n.title }));

  return (
    <Space orientation="vertical" size="large" style={{ width: "100%" }}>
      <Space style={{ width: "100%", justifyContent: "space-between" }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          菜单管理
        </Typography.Title>
        <Space>
          <Button onClick={() => openCreate(selectedId)}>
            {selected ? `在「${selected.title}」下新增` : "新增根菜单"}
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => openCreate(null)}
          >
            新增根菜单
          </Button>
        </Space>
      </Space>

      <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
        用于公开站侧栏。有链接可跳转；无链接且无子项显示「即将推出」。有子节点的菜单不可删除。
      </Typography.Paragraph>

      <Space>
        <Button
          icon={<EditOutlined />}
          disabled={!selected}
          onClick={() => selected && openEdit(selected)}
        >
          编辑选中
        </Button>
        <Button
          danger
          icon={<DeleteOutlined />}
          disabled={!selected}
          onClick={() => selected && handleDelete(selected)}
        >
          删除选中
        </Button>
      </Space>

      <Tree
        showLine
        defaultExpandAll
        treeData={toTreeData(tree)}
        selectedKeys={selectedId ? [selectedId] : []}
        onSelect={(keys) =>
          setSelectedId(keys.length ? String(keys[0]) : null)
        }
        style={{
          background: "transparent",
          minHeight: 200,
          opacity: loading ? 0.5 : 1,
        }}
      />

      <Modal
        title={editing ? "编辑菜单" : "新增菜单"}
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
            name="title"
            label="标题"
            rules={[{ required: true, message: "请输入标题" }]}
          >
            <Input placeholder="菜单标题" />
          </Form.Item>
          <Form.Item name="href" label="链接（可选）">
            <Input placeholder="如 /posts 或 /posts?tag=notes；留空为占位" />
          </Form.Item>
          <Form.Item name="parentId" label="父级">
            <Select
              allowClear
              placeholder="无（根菜单）"
              options={parentOptions}
            />
          </Form.Item>
          <Form.Item name="sortOrder" label="排序（越小越前）">
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            name="enabled"
            label="公开站显示"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
