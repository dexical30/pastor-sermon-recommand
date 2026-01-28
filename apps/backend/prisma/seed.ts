import "dotenv/config";
import { PrismaService } from "../src/shared/prisma/prisma.service";

const prisma = new PrismaService();

async function main() {
  await prisma.$connect();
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
