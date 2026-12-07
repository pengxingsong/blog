"use client";

import { App, Button, Form, Input, Select, Space } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiPatch, apiPost, type PostDetail } from "@/lib/api";

export type CategoryOption = { id: string; name: string; slug: string };
export type TagOption = { id: string; name: string; slug: string };

type Props = {
  mode: "create" | "edit";
  postId?: string;
  initial?: Partial<PostDetail>;
  categories: CategoryOption[];
  tags: TagOption[];
};

type FormValues = {
  title: string;
  slug: string;
  summary?: string;
  content: string;
  status: "draft" | "published";
  categoryId?: string;
  tagIds?: string[];
};

function slugify(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u4e00-\u9fff-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PostForm({
  mode,
  postId,
  initial,
  categories,
  tags,
}: Props) {
  const router = useRouter();
  const { message } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [pending, setPending] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));

  async function onFinish(values: FormValues) {
    setPending(true);
    const body = {
      title: values.title.trim(),
      slug: values.slug.trim(),
      summary: values.summary?.trim() || undefined,
      content: values.content.trim(),
      status: values.status,
      categoryId: values.categoryId || undefined,
      tagIds: values.tagIds ?? [],
    };

    try {
      if (mode === "create") {
        const created = await apiPost<PostDetail>("/api/admin/posts", body);
        message.success("已创建");
        router.replace(`/admin/posts/${created.id}`);
        return;
      }
      if (!postId) throw new Error("缺少文章 id");
      await apiPatch<PostDetail>(`/api/admin/posts/${postId}`, {
        ...body,
        categoryId: values.categoryId || null,
      });
      message.success("已保存");
      router.refresh();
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

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{
        title: initial?.title ?? "",
        slug: initial?.slug ?? "",
        summary: initial?.summary ?? "",
        content: initial?.content ?? "",
        status: initial?.status === "published" ? "published" : "draft",
        categoryId: initial?.category?.id,
        tagIds: initial?.tags?.map((t) => t.id) ?? [],
      }}
      style={{ maxWidth: 720 }}
    >
      <Form.Item
        name="title"
        label="标题"
        rules={[{ required: true, message: "请输入标题" }]}
      >
        <Input
          onChange={(e) => {
            if (!slugTouched) {
              form.setFieldValue("slug", slugify(e.target.value));
            }
          }}
        />
      </Form.Item>
      <Form.Item
        name="slug"
        label="Slug"
        rules={[{ required: true, message: "请输入 slug" }]}
      >
        <Input
          onChange={() => setSlugTouched(true)}
        />
      </Form.Item>
      <Form.Item name="summary" label="摘要">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item
        name="content"
        label="正文"
        rules={[{ required: true, message: "请输入正文" }]}
      >
        <Input.TextArea rows={12} />
      </Form.Item>
      <Form.Item
        name="status"
        label="状态"
        rules={[{ required: true }]}
      >
        <Select
          options={[
            { value: "draft", label: "草稿" },
            { value: "published", label: "已发布" },
          ]}
        />
      </Form.Item>
      <Form.Item name="categoryId" label="分类">
        <Select
          allowClear
          placeholder="无"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
        />
      </Form.Item>
      <Form.Item name="tagIds" label="标签">
        <Select
          mode="multiple"
          allowClear
          placeholder={tags.length ? "选择标签" : "暂无标签，请先创建"}
          options={tags.map((t) => ({ value: t.id, label: t.name }))}
        />
      </Form.Item>
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={pending}>
            {mode === "create" ? "创建" : "保存"}
          </Button>
          <Button onClick={() => router.push("/admin/posts")}>返回列表</Button>
        </Space>
      </Form.Item>
    </Form>
  );
}
