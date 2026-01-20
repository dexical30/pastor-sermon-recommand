-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "vector";

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('YOUTUBE');

-- CreateTable
CREATE TABLE "auth_socials" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "auth_socials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pastor" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "thunbnail" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "pastor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sermon" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "pastorId" INTEGER NOT NULL,

    CONSTRAINT "sermon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sermon_media" (
    "id" SERIAL NOT NULL,
    "sermonId" INTEGER NOT NULL,
    "mediaType" "MediaType" NOT NULL,
    "mediaUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "sermon_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sermon_timeline" (
    "id" SERIAL NOT NULL,
    "sermonId" INTEGER NOT NULL,
    "startAt" INTEGER NOT NULL,
    "endAt" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sermon_timeline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sermon_chunk" (
    "id" SERIAL NOT NULL,
    "startAt" INTEGER NOT NULL,
    "endAt" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "avgLogprob" DOUBLE PRECISION,
    "noSpeechRatio" DOUBLE PRECISION,
    "summary" TEXT,
    "topic" TEXT,
    "keywords" TEXT,
    "importance" DOUBLE PRECISION,
    "sermonId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "sermon_chunk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sermon_chunk_vector" (
    "id" SERIAL NOT NULL,
    "chunkId" INTEGER NOT NULL,
    "embedding" vector(1536) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sermon_chunk_vector_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "auth_socials_userId_key" ON "auth_socials"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "sermon_media_sermonId_key" ON "sermon_media"("sermonId");

-- CreateIndex
CREATE INDEX "sermon_chunk_sermonId_idx" ON "sermon_chunk"("sermonId");

-- CreateIndex
CREATE INDEX "sermon_chunk_startAt_endAt_idx" ON "sermon_chunk"("startAt", "endAt");

-- CreateIndex
CREATE UNIQUE INDEX "sermon_chunk_vector_chunkId_key" ON "sermon_chunk_vector"("chunkId");

-- CreateIndex
CREATE INDEX "sermon_chunk_vector_chunkId_idx" ON "sermon_chunk_vector"("chunkId");

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "user"("username");

-- AddForeignKey
ALTER TABLE "auth_socials" ADD CONSTRAINT "auth_socials_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon" ADD CONSTRAINT "sermon_pastorId_fkey" FOREIGN KEY ("pastorId") REFERENCES "pastor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon_media" ADD CONSTRAINT "sermon_media_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon_timeline" ADD CONSTRAINT "sermon_timeline_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon_chunk" ADD CONSTRAINT "sermon_chunk_sermonId_fkey" FOREIGN KEY ("sermonId") REFERENCES "sermon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sermon_chunk_vector" ADD CONSTRAINT "sermon_chunk_vector_chunkId_fkey" FOREIGN KEY ("chunkId") REFERENCES "sermon_chunk"("id") ON DELETE CASCADE ON UPDATE CASCADE;
