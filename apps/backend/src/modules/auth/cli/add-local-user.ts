import { AppModule } from "@/app.module";
import { AdminUserService } from "@/modules/user/interfaces/http/admin/admin-user.service";
import { NestFactory } from "@nestjs/core";
import { UserRole } from "@prisma/client";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const argv = yargs(hideBin(process.argv))
  .scriptName("add-local-user")
  .usage("$0 --username <username> --password <password> [--role USER|ADMIN]")
  .option("username", {
    alias: "u",
    type: "string",
    demandOption: true,
    describe: "Username for the new user",
  })
  .option("password", {
    alias: "p",
    type: "string",
    demandOption: true,
    describe: "Password for the new user",
  })
  .option("role", {
    alias: "r",
    choices: ["USER", "ADMIN"] as const,
    default: "USER",
    describe: "Role of the new user",
  })
  .help()
  .strict()
  .parseSync();

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const adminUserService = app.get(AdminUserService);

    if (argv.role === "ADMIN") {
      const user = await adminUserService.createAdmin(
        argv.username,
        argv.password
      );

      console.log(
        `Admin user created: ${user.username} (id=${user.id}, role=${user.role})`
      );
    } else {
      const user = await adminUserService.create({
        username: argv.username,
        password: argv.password,
        nickname: argv.username,
        role: UserRole.USER,
      });

      console.log(
        `User created: ${user.username} (id=${user.id}, role=${user.role})`
      );
    }
  } catch (error: any) {
    console.error(
      "Failed to create local user:",
      error?.message ?? error?.toString?.() ?? error
    );
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

run();
