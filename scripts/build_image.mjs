#!/usr/bin/env zx

import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const DOCKERFILES = [
  { file: "docker/Dockerfile.backend", tag: "churchpastor/backend:prod" },
  { file: "docker/Dockerfile.admin", tag: "churchpastor/admin:prod" },
  { file: "docker/Dockerfile.web", tag: "churchpastor/web:prod" },
  { file: "docker/Dockerfile.ai-server", tag: "churchpastor/ai-server:prod" },
];

async function build(dockerfile, tag) {
  console.log(chalk.blue(`Building ${tag}...`));
  await $`docker build -f ${dockerfile} -t ${tag} . --build-arg CI=true`;
}

// Parse arguments with yargs
const argv = await yargs(hideBin(process.argv))
  .option("update-base", {
    alias: "u",
    type: "boolean",
    default: false,
    description: "Rebuild node-base image before building apps",
  })
  .option("help", {
    alias: "h",
    type: "boolean",
    description: "Show help message",
  })
  .usage("Usage: $0 [OPTIONS]")
  .example("$0", "Build apps only (use existing node-base)")
  .example("$0 --update-base", "Rebuild node-base, then build apps")
  .help()
  .parse();

// Step 1: Build node-base if requested
if (argv.updateBase) {
  console.log(chalk.green("Building node-base image..."));
  await build("docker/Dockerfile.node-base", "churchpastor/node-base:latest");
} else {
  console.log(chalk.yellow("Skipping node-base build (use --update-base to rebuild)"));
}

// Step 2: Build all app images
for (const { file, tag } of DOCKERFILES) {
  await build(file, tag);
}

console.log(chalk.green("Done. Run: docker compose -f docker-compose.prod.yml up -d"));
