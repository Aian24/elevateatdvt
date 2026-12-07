import path from "node:path";
import type { NextConfig } from "next";

const isPleskStatic = process.env.PLESK_STATIC === "true";

const nextConfig: NextConfig = {
  trailingSlash: true,
  cacheComponents: !isPleskStatic,
  partialPrefetching: !isPleskStatic,
  ...(isPleskStatic
    ? {
        output: "export",
        images: {
          unoptimized: true,
        },
      }
    : {}),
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
