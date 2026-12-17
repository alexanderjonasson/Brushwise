import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // The CLI (migrate deploy on Vercel) needs a direct connection: through
    // Neon's pooler, migrate's advisory lock times out. The app itself keeps
    // the pooled DATABASE_URL (src/lib/prisma.ts). Locally there is no
    // unpooled URL, so it falls back to DATABASE_URL.
    url: process.env["DATABASE_URL_UNPOOLED"] ?? process.env["DATABASE_URL"],
  },
});
