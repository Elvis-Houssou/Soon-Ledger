import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// ADR 003 : le navigateur n'appelle que /api/* sur l'origine du site ; Next.js relaie vers FastAPI.
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8000";

const nextConfig: NextConfig = {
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
  rewrites() {
    return {
      beforeFiles: [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
