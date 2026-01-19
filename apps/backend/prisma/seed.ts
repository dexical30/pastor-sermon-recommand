import { hashPassword } from "../src/domain/user/util/password-hash";
import { PrismaService } from "../src/shared/prisma/prisma.service";
import "dotenv/config";

const prisma = new PrismaService();

async function main() {
  await prisma.$connect();

  await prisma.user.upsert({
    where: { username: "user" },
    update: {
      username: "user",
      password: hashPassword("password1!"),
      nickname: "user",
    },
    create: {
      username: "user",
      password: hashPassword("password1!"),
      nickname: "user",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
