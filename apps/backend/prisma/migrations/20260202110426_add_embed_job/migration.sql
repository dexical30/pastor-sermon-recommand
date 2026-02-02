-- CreateEnum
CREATE TYPE "SermonJobStatus" AS ENUM ('WAITING', 'DOWNLOADING', 'TRANSCRIBING', 'CHUNKING', 'EMBEDDING', 'SUMMARY', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "sermon_job" (
    "id" SERIAL NOT NULL,
    "sermonId" INTEGER NOT NULL,
    "jobId" TEXT NOT NULL,
    "status" "SermonJobStatus" NOT NULL,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "sermon_job_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sermon_job_sermonId_key" ON "sermon_job"("sermonId");

-- CreateIndex
CREATE UNIQUE INDEX "sermon_job_jobId_key" ON "sermon_job"("jobId");

-- AddForeignKey
ALTER TABLE "sermon_job" ADD CONSTRAINT "sermon_job_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
