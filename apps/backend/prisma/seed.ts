import "dotenv/config";
import { hashPassword } from "../src/domain/user/util/password-hash";
import { PrismaService } from "../src/shared/prisma/prisma.service";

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

  // Pastor 생성
  const pastor = await prisma.pastor.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "김목사",
      thunbnail: "https://example.com/pastor.jpg",
      description: "샘플 목사님입니다.",
    },
  });

  // Sermon 생성
  await prisma.sermon.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: "샘플 설교",
      description: "이것은 테스트용 샘플 설교입니다.",
      pastorId: pastor.id,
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
