#!/usr/bin/env zx

import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceDir = path.resolve(__dirname, "source");

const rawArgs = process.argv.slice(2);
const args = rawArgs.filter((arg) => {
  if (arg === __filename) return false;
  if (arg === "templates/admin/create.mjs") return false;
  if (arg.endsWith("/templates/admin/create.mjs")) return false;
  if (arg.endsWith("\\templates\\admin\\create.mjs")) return false;
  return true;
});

const force = args.includes("--force");
const targetArg = args.find((arg) => !arg.startsWith("--"));

function printUsage() {
  console.log("Usage: zx templates/admin/create.mjs <target-dir> [--force]");
  console.log("Example: zx templates/admin/create.mjs apps/sample/admin");
}

if (!targetArg) {
  printUsage();
  process.exit(1);
}

if (!existsSync(sourceDir)) {
  throw new Error(`Template source not found: ${sourceDir}`);
}

const targetDir = path.resolve(process.cwd(), targetArg);

if (existsSync(targetDir) && !force) {
  throw new Error(
    `Target directory already exists: ${targetDir}\n` +
      "Use --force to overwrite existing files."
  );
}

await fs.mkdir(targetDir, { recursive: true });
await fs.cp(sourceDir, targetDir, { recursive: true, force });

console.log(`Admin template created at: ${targetDir}`);
