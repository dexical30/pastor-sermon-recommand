#!/usr/bin/env zx

import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const DOCKER_DIR = "apps/church-pastor/docker";
const COMPOSE_CI_FILE = `${DOCKER_DIR}/docker-compose.ci.yml`;
const COMPOSE_PROD_FILE = `${DOCKER_DIR}/docker-compose.prod.yml`;

const DOCKERFILES = [
  {
    file: `${DOCKER_DIR}/Dockerfile.backend`,
    tag: "churchpastor/backend:prod",
    name: "backend",
  },
  {
    file: `${DOCKER_DIR}/Dockerfile.admin`,
    tag: "churchpastor/admin:prod",
    name: "admin",
  },
  {
    file: `${DOCKER_DIR}/Dockerfile.app`,
    tag: "churchpastor/app:prod",
    name: "app",
  },
  {
    file: `${DOCKER_DIR}/Dockerfile.ai-server`,
    tag: "churchpastor/ai-server:prod",
    name: "ai-server",
  },
];

const VALID_TARGETS = DOCKERFILES.map((d) => d.name);

async function build(dockerfile, tag) {
  console.log(chalk.blue(`Building ${tag}...`));
  if (process.platform === "linux") {
    await $`docker build -f ${dockerfile} -t ${tag} . --build-arg CI=true --add-host=host.docker.internal:host-gateway`;
  } else {
    await $`docker build -f ${dockerfile} -t ${tag} . --build-arg CI=true`;
  }
}

// Parse arguments with yargs
const argv = await yargs(hideBin(process.argv))
  .option("update-base", {
    alias: "u",
    type: "boolean",
    default: false,
    description: "Rebuild node-base image before building apps",
  })
  .option("target", {
    alias: "t",
    type: "array",
    string: true,
    description:
      "Build specific targets only (can be specified multiple times)",
    choices: VALID_TARGETS,
  })
  .option("help", {
    alias: "h",
    type: "boolean",
    description: "Show help message",
  })
  .usage("Usage: $0 [OPTIONS]")
  .example("$0", "Build all apps (use existing node-base)")
  .example("$0 --update-base", "Rebuild node-base, then build all apps")
  .example("$0 --target admin", "Build admin app only")
  .example(
    "$0 --target admin --target backend",
    "Build admin and backend apps only"
  )
  .example(
    "$0 -t admin -t backend -u",
    "Rebuild node-base, then build admin and backend"
  )
  .help()
  .parse();

// Validate targets if specified
const targets = argv.target || [];
if (targets.length > 0) {
  const invalidTargets = targets.filter((t) => !VALID_TARGETS.includes(t));
  if (invalidTargets.length > 0) {
    console.error(chalk.red(`Invalid targets: ${invalidTargets.join(", ")}`));
    console.error(chalk.yellow(`Valid targets: ${VALID_TARGETS.join(", ")}`));
    process.exit(1);
  }
}

// step 0: start ci container
await $`docker compose -f ${COMPOSE_CI_FILE} up -d`;

try {
  // Step 1: Build node-base if requested
  if (argv.updateBase) {
    console.log(chalk.green("Building node-base image..."));
    await build(
      `${DOCKER_DIR}/Dockerfile.node-base`,
      "churchpastor/node-base:latest"
    );
  } else {
    console.log(
      chalk.yellow("Skipping node-base build (use --update-base to rebuild)")
    );
  }

  // Step 2: Build selected app images
  const filesToBuild =
    targets.length > 0
      ? DOCKERFILES.filter((d) => targets.includes(d.name))
      : DOCKERFILES;

  if (filesToBuild.length === 0) {
    console.log(chalk.yellow("No targets to build."));
    process.exit(0);
  }

  if (targets.length > 0) {
    console.log(chalk.cyan(`Building selected targets: ${targets.join(", ")}`));
  }

  for (const { file, tag } of filesToBuild) {
    await build(file, tag);
  }
} catch (error) {
  console.error(chalk.red("Error building images:"));
  console.error(error);
  process.exit(1);
} finally {
  await $`docker compose -f ${COMPOSE_CI_FILE} down`;
}

console.log(
  chalk.green(`Done. Run: docker compose -f ${COMPOSE_PROD_FILE} up -d`)
);
