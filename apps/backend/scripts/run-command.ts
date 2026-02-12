/**
 * Backend command dispatcher.
 *
 * 규칙:
 * - `src` 하위의 `command/*.ts` 파일을 모두 스캔해서
 *   파일명(확장자 제거)을 command 이름으로 사용합니다.
 *
 * 예)
 *   src/modules/auth/command/add-local-user.ts  -> command: add-local-user
 *
 * 사용 예:
 *   ts-node scripts/run-command.ts add-local-user --username user001 --password 1234
 */

import fs from "fs";
import path from "path";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

type CommandMap = Map<string, string>;

async function discoverCommands(rootDir: string): Promise<CommandMap> {
  const commandMap: CommandMap = new Map();

  async function walk(dir: string): Promise<void> {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        if (entry.name === "command") {
          const commandFiles = await fs.promises.readdir(fullPath, {
            withFileTypes: true,
          });

          for (const file of commandFiles) {
            if (!file.isFile()) continue;

            const ext = path.extname(file.name);
            if (ext !== ".ts" && ext !== ".js") continue;

            const commandName = path.basename(file.name, ext);
            commandMap.set(commandName, path.join(fullPath, file.name));
          }
        } else {
          await walk(fullPath);
        }
      }
    }
  }

  await walk(rootDir);

  return commandMap;
}

async function main() {
  const srcRoot = path.resolve(__dirname, "../src");
  const commands = await discoverCommands(srcRoot);

  const available = Array.from(commands.keys()).sort();

  const rawArgv = hideBin(process.argv);

  await yargs(rawArgv)
    .scriptName("run-command")
    .usage("Usage: $0 <command> [options]")
    .command(
      "$0 <command>",
      "Run backend command",
      (y) =>
        y.positional("command", {
          describe: "Command name",
          type: "string",
          choices: available.length ? available : undefined,
        }),
      async (argv) => {
        const command = argv.command as string | undefined;

        if (!command || !commands.has(command)) {
          // eslint-disable-next-line no-console
          console.error(
            ["", "Available commands:", ...available.map((c) => `  - ${c}`)].join(
              "\n"
            )
          );
          process.exitCode = 1;
          return;
        }

        const targetFile = commands.get(command)!;

        const originalArgv = process.argv;
        const nodeBin = process.argv[0] ?? "node";
        const scriptPath = process.argv[1] ?? "";

        try {
          const passThroughArgs = rawArgv.slice(1);
          process.argv = [nodeBin, scriptPath, ...passThroughArgs];

          const relativePath = path
            .relative(__dirname, targetFile)
            .replace(/\\/g, "/");
          const importPath = relativePath.startsWith(".")
            ? relativePath
            : `./${relativePath}`;

          await import(importPath);
        } catch (error: any) {
          // eslint-disable-next-line no-console
          console.error(
            `Failed to execute command "${command}":`,
            error?.message ?? error?.toString?.() ?? error
          );
          process.exitCode = 1;
        } finally {
          process.argv = originalArgv;
        }
      }
    )
    .help()
    .strict(false)
    .parseAsync();
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
main();
