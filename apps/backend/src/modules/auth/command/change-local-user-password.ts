import { AppModule } from "@/app.module";
import { PrismaService } from "@/infra/prisma/prisma.service";
import {
  PASSWORD_HASHER_PORT,
  type PasswordHasherPort,
} from "@/modules/auth/ports/password-hasher.port";
import { NestFactory } from "@nestjs/core";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const argv = yargs(hideBin(process.argv))
  .scriptName("change-local-user-password")
  .usage("$0 --username <username> --password <new_password>")
  .option("username", {
    alias: "u",
    type: "string",
    demandOption: true,
    describe: "Username of the user",
  })
  .option("password", {
    alias: "p",
    type: "string",
    demandOption: true,
    describe: "New password",
  })
  .help()
  .strict()
  .parseSync();

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const prisma = app.get(PrismaService);
    const passwordHasher = app.get<PasswordHasherPort>(PASSWORD_HASHER_PORT);

    const localAuth = await prisma.localAuth.findUnique({
      where: { username: argv.username },
      include: {
        user: {
          select: {
            id: true,
            role: true,
          },
        },
      },
    });

    if (!localAuth) {
      throw new Error(`User not found for username: ${argv.username}`);
    }

    const hashedPassword = passwordHasher.hash(argv.password);

    await prisma.localAuth.update({
      where: { id: localAuth.id },
      data: { password: hashedPassword },
    });

    console.log(
      `Password updated: ${argv.username} (userId=${localAuth.user.id}, role=${localAuth.user.role})`
    );
  } catch (error: any) {
    console.error(
      "Failed to change password:",
      error?.message ?? error?.toString?.() ?? error
    );
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

run();
