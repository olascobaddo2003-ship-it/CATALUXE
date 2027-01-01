import type { NextConfig } from "next";

const hostPackage = process.env.CATALUXE_HOST_PACKAGE === "1";

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  outputFileTracingIncludes: {
    "/*": ["./node_modules/next/dist/compiled/next-server/**/*", "./node_modules/next/dist/build/adapter/**/*"],
  },
  outputFileTracingExcludes: {
    "/*": ["./data/**/*", "./public/uploads/**/*", "./dist/**/*"],
    "next-server": ["./data/**/*", "./public/uploads/**/*", "./dist/**/*"],
  },
  // Hosting packages skip Sharp at runtime. Photos still render through next/image.
  images: hostPackage ? { unoptimized: true } : undefined,
};

export default nextConfig;
