import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  serverExternalPackages: ["ssh2", "@electric-sql/pglite"],
  experimental: {
    proxyClientMaxBodySize: "150mb",
    serverActions: {
      bodySizeLimit: "150mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
