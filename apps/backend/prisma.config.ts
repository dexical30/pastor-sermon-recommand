import { defineConfig, env } from "prisma/config";
import "dotenv/config";

export default defineConfig({
  schema: "../../packages/prisma/prisma",
  migrations: {
    path: "../../packages/prisma/prisma/migrations",
    seed: "tsx ../../packages/prisma/prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
