/*
  Warnings:

  - Made the column `description` on table `youtube_video` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "youtube_video_youtubeVideoId_key";

-- AlterTable
ALTER TABLE "youtube_video" ALTER COLUMN "description" SET NOT NULL;
