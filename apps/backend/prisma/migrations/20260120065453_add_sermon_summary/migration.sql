-- CreateEnum
CREATE TYPE "SummaryType" AS ENUM ('CHUNK', 'SERMON');

-- AlterTable
ALTER TABLE "sermon" ADD COLUMN     "summary" TEXT;

-- CreateTable
CREATE TABLE "sermon_summary" (
    "id" SERIAL NOT NULL,
    "sermonId" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "startAt" INTEGER NOT NULL,
    "endAt" INTEGER NOT NULL,
    "summaryType" "SummaryType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sermon_summary_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "sermon_summary" ADD CONSTRAINT "sermon_summary_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
