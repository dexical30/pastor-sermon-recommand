-- CreateTable
CREATE TABLE "youtube_playlist" (
    "id" SERIAL NOT NULL,
    "youtubePlaylistId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "channelId" TEXT,
    "channelTitle" TEXT,
    "thumbnailUrl" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "youtube_playlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "youtube_video" (
    "id" SERIAL NOT NULL,
    "youtubeVideoId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "channelId" TEXT,
    "channelTitle" TEXT,
    "thumbnailUrl" TEXT,
    "publishedAt" TIMESTAMP(3),
    "playlistId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "youtube_video_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "youtube_playlist_youtubePlaylistId_key" ON "youtube_playlist"("youtubePlaylistId");

-- CreateIndex
CREATE INDEX "youtube_playlist_youtubePlaylistId_idx" ON "youtube_playlist"("youtubePlaylistId");

-- CreateIndex
CREATE UNIQUE INDEX "youtube_video_youtubeVideoId_key" ON "youtube_video"("youtubeVideoId");

-- CreateIndex
CREATE INDEX "youtube_video_youtubeVideoId_idx" ON "youtube_video"("youtubeVideoId");

-- CreateIndex
CREATE INDEX "youtube_video_playlistId_idx" ON "youtube_video"("playlistId");

-- AddForeignKey
ALTER TABLE "youtube_video" ADD CONSTRAINT "youtube_video_playlistId_fkey" FOREIGN KEY ("playlistId") REFERENCES "youtube_playlist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
