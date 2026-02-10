-- DropIndex
DROP INDEX "youtube_video_youtubeVideoId_idx";

-- AlterTable
ALTER TABLE "sermon_job" ALTER COLUMN "status" SET DEFAULT 'WAITING';
