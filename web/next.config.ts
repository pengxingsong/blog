import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["antd", "@ant-design/icons", "@ant-design/cssinjs"],
  async redirects() {
    return [
      {
        source: "/admin/menus",
        destination: "/admin/menus/front",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.API_INTERNAL_URL ?? "http://localhost:3001"}/api/:path*`,
      },
      // app/public 是普通路径段（非 route group），用 rewrite 保持原有前台 URL
      { source: "/", destination: "/public" },
      { source: "/posts", destination: "/public/posts" },
      { source: "/posts/:path*", destination: "/public/posts/:path*" },
      { source: "/music", destination: "/public/music" },
      { source: "/album/:slug", destination: "/public/album/:slug" },
      { source: "/song/:slug", destination: "/public/song/:slug" },
    ];
  },
};

export default nextConfig;
