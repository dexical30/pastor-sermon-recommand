/*
  Warnings:

  - The values [DOWNLOADING,TRANSCRIBING,CHUNKING,EMBEDDING,SUMMARY] on the enum `SermonJobStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "SermonJobStep" AS ENUM ('INIT', 'DOWNLOADING', 'TRANSCRIBING', 'CHUNKING', 'EMBEDDING', 'SUMMARY');

-- AlterEnum
BEGIN;
CREATE TYPE "SermonJobStatus_new" AS ENUM ('WAITING', 'COMPLETED', 'FAILED');
ALTER TABLE "public"."sermon_job" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "sermon_job" ALTER COLUMN "status" TYPE "SermonJobStatus_new" USING ("status"::text::"SermonJobStatus_new");
ALTER TYPE "SermonJobStatus" RENAME TO "SermonJobStatus_old";
ALTER TYPE "SermonJobStatus_new" RENAME TO "SermonJobStatus";
DROP TYPE "public"."SermonJobStatus_old";
ALTER TABLE "sermon_job" ALTER COLUMN "status" SET DEFAULT 'WAITING';
COMMIT;

-- AlterTable
ALTER TABLE "sermon_job" ADD COLUMN     "step" "SermonJobStep" NOT NULL DEFAULT 'INIT';
