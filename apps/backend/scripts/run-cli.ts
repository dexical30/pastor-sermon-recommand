/**
 * Backend CLI dispatcher.
 *
 * 규칙:
 * - `src/**\/cli\/*.ts` 파일을 모두 스캔해서
 *   파일명(확장자 제거)을 command 이름으로 사용합니다.
 *
 * 예)
 *   src/modules/auth/cli/add-local-user.ts  -> command: add-local-user
 *
 * 사용 예:
 *   ts-node scripts/run-cli.ts add-local-user --username user001 --password 1234
 */

import fs from "fs";
import path from "path";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

type CliCommandMap = Map<string, string>;

async function discoverCliCommands(rootDir: string): Promise<CliCommandMap> {
  const commandMap: CliCommandMap = new Map();

  async function walk(dir: string): Promise<void> {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        if (entry.name === "cli") {
          const cliFiles = await fs.promises.readdir(fullPath, {
            withFileTypes: true,
          });

          for (const file of cliFiles) {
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
  const commands = await discoverCliCommands(srcRoot);

  const available = Array.from(commands.keys()).sort();

  const rawArgv = hideBin(process.argv);

  await yargs(rawArgv)
    .scriptName("run-cli")
    .usage("Usage: $0 <command> [options]")
    .command(
      "$0 <command>",
      "Run backend CLI command",
      (y) =>
        y
          .positional("command", {
            describe: "CLI command name",
            type: "string",
            choices: available.length ? available : undefined,
          }),
      async (argv) => {
        const command = argv.command as string | undefined;

        if (!command || !commands.has(command)) {
          // yargs가 choices 기반으로 에러/헬프를 출력하지만,
          // 방어적으로 한 번 더 안내 메시지를 남긴다.
          // eslint-disable-next-line no-console
          console.error(
            [
              "",
              "Available commands:",
              ...available.map((c) => `  - ${c}`),
            ].join("\n")
          );
          process.exitCode = 1;
          return;
        }

        const targetFile = commands.get(command)!;

        const originalArgv = process.argv;
        const nodeBin = process.argv[0] ?? "node";
        const scriptPath = process.argv[1] ?? "";

        try {
          // rawArgv는 `run-cli <command> ...args` 에서 `<command>` 이후 인자 전체를 포함한다.
          const passThroughArgs = rawArgv.slice(1);

          // 하위 CLI에서 yargs(hideBin(process.argv))를 사용하므로,
          // 여기서는 run-cli와 command 토큰을 제거한 인자만 넘겨준다.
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
            `Failed to execute CLI command "${command}":`,
            error?.message ?? error?.toString?.() ?? error
          );
          process.exitCode = 1;
        } finally {
          process.argv = originalArgv;
        }
      }
    )
    .help()
    // 서브 커맨드에 옵션을 그대로 넘겨야 하므로 엄격 모드는 끈다.
    .strict(false)
    .parseAsync();
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
main();
