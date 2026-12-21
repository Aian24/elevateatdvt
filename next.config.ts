import path from "node:path";
import type { NextConfig } from "next";

const isPleskStatic = process.env.PLESK_STATIC === "true";

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  cacheComponents: !isPleskStatic,
  partialPrefetching: !isPleskStatic,
  ...(isPleskStatic
    ? {
        output: "export",
        images: {
          unoptimized: true,
        },
      }
    : {
        async headers() {
          return [
            {
              source: "/assets/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, stale-while-revalidate=86400",
                },
              ],
            },
          ];
        },
      }),
  turbopack: {
    ...(isPleskStatic ? { root: path.resolve(__dirname, "..") } : {}),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
