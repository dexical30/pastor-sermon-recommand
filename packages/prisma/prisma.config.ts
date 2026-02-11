import "dotenv/config";
import { defineConfig } from "prisma/config";

const url =
  process.env.CI == "true"
    ? process.env.DATABASE_CI_URL
    : process.env.DATABASE_URL;

console.log("URL", url);

export default defineConfig({
  schema: "./prisma",
  migrations: {
    path: "./prisma/migrations",
    seed: "tsx ./prisma/seed.ts",
  },
  typedSql: {
    path: "./prisma/sql",
  },
  datasource: {
    url: url,
  },
});
