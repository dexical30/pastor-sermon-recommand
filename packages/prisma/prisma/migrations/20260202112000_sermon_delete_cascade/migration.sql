-- DropForeignKey
ALTER TABLE "sermon_chunk" DROP CONSTRAINT "sermon_chunk_sermonId_fkey";

-- DropForeignKey
ALTER TABLE "sermon_job" DROP CONSTRAINT "sermon_job_sermonId_fkey";

-- DropForeignKey
ALTER TABLE "sermon_summary" DROP CONSTRAINT "sermon_summary_sermonId_fkey";

-- DropForeignKey
ALTER TABLE "sermon_timeline" DROP CONSTRAINT "sermon_timeline_sermonId_fkey";

-- AddForeignKey
ALTER TABLE "sermon_job" ADD CONSTRAINT "sermon_job_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon_timeline" ADD CONSTRAINT "sermon_timeline_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon_chunk" ADD CONSTRAINT "sermon_chunk_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon_summary" ADD CONSTRAINT "sermon_summary_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE CASCADE ON UPDATE CASCADE;
