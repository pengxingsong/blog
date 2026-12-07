"use client";

import { createCache, extractStyle, StyleProvider } from "@ant-design/cssinjs";
import type Entity from "@ant-design/cssinjs/es/Cache";
import { App, ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import { useServerInsertedHTML } from "next/navigation";
import { useMemo, type ReactNode } from "react";

/** Admin-only Ant Design providers — default light theme (option A). */
export function AntdProviders({ children }: { children: ReactNode }) {
  const cache = useMemo<Entity>(() => createCache(), []);

  useServerInsertedHTML(() => (
    <style
      id="antd"
      dangerouslySetInnerHTML={{ __html: extractStyle(cache, true) }}
    />
  ));

  return (
    <StyleProvider cache={cache}>
      <ConfigProvider
        locale={zhCN}
        theme={{
          token: {
            borderRadius: 6,
          },
        }}
      >
        <App>{children}</App>
      </ConfigProvider>
    </StyleProvider>
  );
}
