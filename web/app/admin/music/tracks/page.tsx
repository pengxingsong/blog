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
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ApiError, apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";

type AlbumOpt = { id: string; title: string; slug: string };

type Track = {
  id: string;
  albumId: string;
  title: string;
  slug: string;
  artist: string | null;
  audioUrl: string | null;
  coverUrl: string | null;
  trackNo: number;
  durationSec: number | null;
  enabled: boolean;
  lyrics: string | null;
  album: AlbumOpt;
};

type FormValues = {
  albumId: string;
  title: string;
  slug: string;
  artist?: string;
  audioUrl?: string;
  coverUrl?: string;
  trackNo?: number;
  durationSec?: number | null;
  enabled?: boolean;
  lyrics?: string;
};

function TracksAdminInner() {
  const { message, modal } = App.useApp();
  const searchParams = useSearchParams();
  const albumFilter = searchParams.get("albumId") || undefined;
  const [form] = Form.useForm<FormValues>();
  const [items, setItems] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<AlbumOpt[]>([]);
  const [editing, setEditing] = useState<Track | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = albumFilter
        ? `?albumId=${encodeURIComponent(albumFilter)}`
        : "";
      const [tracks, albumRows] = await Promise.all([
        apiGet<Track[]>(`/api/admin/music/tracks${qs}`),
        apiGet<Array<AlbumOpt & { title: string }>>("/api/admin/music/albums"),
      ]);
      setItems(tracks);
      setAlbums(
        albumRows.map((a) => ({ id: a.id, title: a.title, slug: a.slug })),
      );
    } catch (err) {
      message.error(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [albumFilter, message]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      albumId: albumFilter,
      trackNo: 1,
      enabled: true,
    });
    setOpen(true);
  }

  function openEdit(item: Track) {
    setEditing(item);
    form.setFieldsValue({
      albumId: item.albumId,
      title: item.title,
      slug: item.slug,
      artist: item.artist ?? undefined,
      audioUrl: item.audioUrl ?? undefined,
      coverUrl: item.coverUrl ?? undefined,
      trackNo: item.trackNo,
      durationSec: item.durationSec,
      enabled: item.enabled,
      lyrics: item.lyrics ?? undefined,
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
        albumId: values.albumId,
        title: values.title.trim(),
        slug: values.slug.trim(),
        artist: values.artist?.trim() || null,
        audioUrl: values.audioUrl?.trim() || null,
        coverUrl: values.coverUrl?.trim() || null,
        trackNo: values.trackNo ?? 1,
        durationSec: values.durationSec ?? null,
        enabled: values.enabled ?? true,
        lyrics: values.lyrics?.trim() || null,
      };
      setPending(true);
      if (editing) {
        await apiPatch(`/api/admin/music/tracks/${editing.id}`, body);
        message.success("已更新");
      } else {
        await apiPost("/api/admin/music/tracks", body);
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

  function handleDelete(item: Track) {
    modal.confirm({
      title: "确认删除",
      content: `确定删除曲目「${item.title}」？`,
      okType: "danger",
      onOk: async () => {
        try {
          await apiDelete(`/api/admin/music/tracks/${item.id}`);
          message.success("已删除");
          await load();
        } catch (err) {
          message.error(err instanceof ApiError ? err.message : "删除失败");
        }
      },
    });
  }

  const columns: ColumnsType<Track> = [
    { title: "#", dataIndex: "trackNo", width: 60 },
    { title: "标题", dataIndex: "title" },
    {
      title: "专辑",
      render: (_, r) => r.album?.title ?? "—",
    },
    {
      title: "音频",
      width: 80,
      render: (_, r) => (r.audioUrl ? "有" : "无"),
    },
    {
      title: "启用",
      width: 80,
      render: (v: boolean) => (v ? "是" : "否"),
      dataIndex: "enabled",
    },
    {
      title: "操作",
      width: 140,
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
      <Space
        style={{
          marginBottom: 16,
          width: "100%",
          justifyContent: "space-between",
        }}
      >
        <div>
          <Typography.Title level={4} style={{ margin: 0 }}>
            曲目管理
          </Typography.Title>
          <Typography.Text type="secondary">
            音频请填外链 URL；上传接口预留（501）
          </Typography.Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增曲目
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
        title={editing ? "编辑曲目" : "新增曲目"}
        open={open}
        onOk={() => void onOk()}
        onCancel={closeModal}
        confirmLoading={pending}
        width={640}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="albumId"
            label="所属专辑"
            rules={[{ required: true, message: "必选" }]}
          >
            <Select
              options={albums.map((a) => ({ value: a.id, label: a.title }))}
            />
          </Form.Item>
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
          <Form.Item name="artist" label="艺人（可空，回落到专辑）">
            <Input />
          </Form.Item>
          <Form.Item name="audioUrl" label="音频 URL">
            <Input placeholder="https://...mp3" />
          </Form.Item>
          <Form.Item
            name="lyrics"
            label="歌词（纯文本或 LRC，一行一句）"
          >
            <Input.TextArea rows={6} placeholder={"[00:12.00]第一句\n第二句"} />
          </Form.Item>
          <Form.Item name="coverUrl" label="封面 URL">
            <Input placeholder="https://..." />
          </Form.Item>
          <Space size="large" wrap>
            <Form.Item name="trackNo" label="曲序">
              <InputNumber min={1} style={{ width: 120 }} />
            </Form.Item>
            <Form.Item name="durationSec" label="时长(秒)">
              <InputNumber min={0} style={{ width: 140 }} />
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

export default function AdminMusicTracksPage() {
  return (
    <Suspense fallback={<Typography.Text>加载中…</Typography.Text>}>
      <TracksAdminInner />
    </Suspense>
  );
}
