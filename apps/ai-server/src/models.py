from typing import Optional
import datetime

from pgvector.sqlalchemy import Vector
from sqlalchemy import DateTime, Double, Enum, ForeignKeyConstraint, Index, Integer, PrimaryKeyConstraint, String, Text, text
from sqlalchemy.dialects.postgresql import TIMESTAMP
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass


class PrismaMigrations(Base):
    __tablename__ = '_prisma_migrations'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='_prisma_migrations_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    checksum: Mapped[str] = mapped_column(String(64), nullable=False)
    migration_name: Mapped[str] = mapped_column(String(255), nullable=False)
    started_at: Mapped[datetime.datetime] = mapped_column(DateTime(True), nullable=False, server_default=text('now()'))
    applied_steps_count: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text('0'))
    finished_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))
    logs: Mapped[Optional[str]] = mapped_column(Text)
    rolled_back_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))


class Pastor(Base):
    __tablename__ = 'pastor'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='pastor_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    thunbnail: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))

    sermon: Mapped[list['Sermon']] = relationship('Sermon', back_populates='pastor')


class User(Base):
    __tablename__ = 'user'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='user_pkey'),
        Index('user_nickname_key', 'nickname', unique=True),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nickname: Mapped[str] = mapped_column(Text, nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    role: Mapped[str] = mapped_column(Enum('USER', 'ADMIN', name='UserRole'), nullable=False, server_default=text('\'USER\'::"UserRole"'))
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))

    auth_local: Mapped[list['AuthLocal']] = relationship('AuthLocal', back_populates='user')
    auth_socials: Mapped[list['AuthSocials']] = relationship('AuthSocials', back_populates='user')


class YoutubePlaylist(Base):
    __tablename__ = 'youtube_playlist'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='youtube_playlist_pkey'),
        Index('youtube_playlist_youtubePlaylistId_idx', 'youtubePlaylistId'),
        Index('youtube_playlist_youtubePlaylistId_key', 'youtubePlaylistId', unique=True),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    youtubePlaylistId: Mapped[str] = mapped_column(Text, nullable=False)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    channelId: Mapped[Optional[str]] = mapped_column(Text)
    channelTitle: Mapped[Optional[str]] = mapped_column(Text)
    thumbnailUrl: Mapped[Optional[str]] = mapped_column(Text)
    publishedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))

    youtube_video: Mapped[list['YoutubeVideo']] = relationship('YoutubeVideo', back_populates='youtube_playlist')


class AuthLocal(Base):
    __tablename__ = 'auth_local'
    __table_args__ = (
        ForeignKeyConstraint(['userId'], ['public.user.id'], ondelete='RESTRICT', onupdate='CASCADE', name='auth_local_userId_fkey'),
        PrimaryKeyConstraint('id', name='auth_local_pkey'),
        Index('auth_local_userId_key', 'userId', unique=True),
        Index('auth_local_username_key', 'username', unique=True),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    userId: Mapped[int] = mapped_column(Integer, nullable=False)
    username: Mapped[str] = mapped_column(Text, nullable=False)
    password: Mapped[str] = mapped_column(Text, nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)

    user: Mapped['User'] = relationship('User', back_populates='auth_local')


class AuthSocials(Base):
    __tablename__ = 'auth_socials'
    __table_args__ = (
        ForeignKeyConstraint(['userId'], ['public.user.id'], ondelete='RESTRICT', onupdate='CASCADE', name='auth_socials_userId_fkey'),
        PrimaryKeyConstraint('id', name='auth_socials_pkey'),
        Index('auth_socials_userId_key', 'userId', unique=True),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    userId: Mapped[int] = mapped_column(Integer, nullable=False)

    user: Mapped['User'] = relationship('User', back_populates='auth_socials')


class Sermon(Base):
    __tablename__ = 'sermon'
    __table_args__ = (
        ForeignKeyConstraint(['pastorId'], ['public.pastor.id'], ondelete='RESTRICT', onupdate='CASCADE', name='sermon_pastorId_fkey'),
        PrimaryKeyConstraint('id', name='sermon_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    pastorId: Mapped[int] = mapped_column(Integer, nullable=False)
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))
    summary: Mapped[Optional[str]] = mapped_column(Text)
    allText: Mapped[Optional[str]] = mapped_column('all_text', Text)
    keyward: Mapped[Optional[str]] = mapped_column(Text)

    pastor: Mapped['Pastor'] = relationship('Pastor', back_populates='sermon')
    sermon_chunk: Mapped[list['SermonChunk']] = relationship('SermonChunk', back_populates='sermon')
    sermon_job: Mapped[list['SermonJob']] = relationship('SermonJob', back_populates='sermon')
    sermon_media: Mapped[list['SermonMedia']] = relationship('SermonMedia', back_populates='sermon')
    sermon_summary: Mapped[list['SermonSummary']] = relationship('SermonSummary', back_populates='sermon')
    sermon_timeline: Mapped[list['SermonTimeline']] = relationship('SermonTimeline', back_populates='sermon')


class YoutubeVideo(Base):
    __tablename__ = 'youtube_video'
    __table_args__ = (
        ForeignKeyConstraint(['playlistId'], ['public.youtube_playlist.id'], ondelete='SET NULL', onupdate='CASCADE', name='youtube_video_playlistId_fkey'),
        PrimaryKeyConstraint('id', name='youtube_video_pkey'),
        Index('youtube_video_playlistId_idx', 'playlistId'),
        Index('youtube_video_youtubeVideoId_idx', 'youtubeVideoId'),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    youtubeVideoId: Mapped[str] = mapped_column(Text, nullable=False)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    channelId: Mapped[Optional[str]] = mapped_column(Text)
    channelTitle: Mapped[Optional[str]] = mapped_column(Text)
    thumbnailUrl: Mapped[Optional[str]] = mapped_column(Text)
    publishedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))
    playlistId: Mapped[Optional[int]] = mapped_column(Integer)
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))

    youtube_playlist: Mapped[Optional['YoutubePlaylist']] = relationship('YoutubePlaylist', back_populates='youtube_video')


class SermonChunk(Base):
    __tablename__ = 'sermon_chunk'
    __table_args__ = (
        ForeignKeyConstraint(['sermonId'], ['public.sermon.id'], ondelete='CASCADE', onupdate='CASCADE', name='sermon_chunk_sermonId_fkey'),
        PrimaryKeyConstraint('id', name='sermon_chunk_pkey'),
        Index('sermon_chunk_sermonId_idx', 'sermonId'),
        Index('sermon_chunk_startAt_endAt_idx', 'startAt', 'endAt'),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    startAt: Mapped[int] = mapped_column(Integer, nullable=False)
    endAt: Mapped[int] = mapped_column(Integer, nullable=False)
    text_: Mapped[str] = mapped_column('text', Text, nullable=False)
    sermonId: Mapped[int] = mapped_column(Integer, nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    avgLogprob: Mapped[Optional[float]] = mapped_column(Double(53))
    noSpeechRatio: Mapped[Optional[float]] = mapped_column(Double(53))
    summary: Mapped[Optional[str]] = mapped_column(Text)
    topic: Mapped[Optional[str]] = mapped_column(Text)
    keywords: Mapped[Optional[str]] = mapped_column(Text)
    importance: Mapped[Optional[float]] = mapped_column(Double(53))
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))

    sermon: Mapped['Sermon'] = relationship('Sermon', back_populates='sermon_chunk')
    sermon_chunk_vector: Mapped[list['SermonChunkVector']] = relationship('SermonChunkVector', back_populates='sermon_chunk')


class SermonJob(Base):
    __tablename__ = 'sermon_job'
    __table_args__ = (
        ForeignKeyConstraint(['sermonId'], ['public.sermon.id'], ondelete='CASCADE', onupdate='CASCADE', name='sermon_job_sermonId_fkey'),
        PrimaryKeyConstraint('id', name='sermon_job_pkey'),
        Index('sermon_job_jobId_key', 'jobId', unique=True),
        Index('sermon_job_sermonId_key', 'sermonId', unique=True),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    sermonId: Mapped[int] = mapped_column(Integer, nullable=False)
    jobId: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(Enum('WAITING', 'PROCESSING', 'COMPLETED', 'FAILED', name='SermonJobStatus'), nullable=False)
    step: Mapped[str] = mapped_column(Enum('INIT', 'DOWNLOADING', 'TRANSCRIBING', 'CHUNKING', 'EMBEDDING', 'SUMMARY', name='SermonJobStep'), nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    error: Mapped[Optional[str]] = mapped_column(Text)
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))

    sermon: Mapped['Sermon'] = relationship('Sermon', back_populates='sermon_job')


class SermonMedia(Base):
    __tablename__ = 'sermon_media'
    __table_args__ = (
        ForeignKeyConstraint(['sermonId'], ['public.sermon.id'], ondelete='CASCADE', onupdate='CASCADE', name='sermon_media_sermonId_fkey'),
        PrimaryKeyConstraint('id', name='sermon_media_pkey'),
        Index('sermon_media_sermonId_key', 'sermonId', unique=True),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    sermonId: Mapped[int] = mapped_column(Integer, nullable=False)
    mediaType: Mapped[str] = mapped_column(Enum('YOUTUBE', name='MediaType'), nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))
    updatedAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False)
    mediaUrl: Mapped[Optional[str]] = mapped_column(Text)
    deletedAt: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP(precision=3))

    sermon: Mapped['Sermon'] = relationship('Sermon', back_populates='sermon_media')


class SermonSummary(Base):
    __tablename__ = 'sermon_summary'
    __table_args__ = (
        ForeignKeyConstraint(['sermonId'], ['public.sermon.id'], ondelete='CASCADE', onupdate='CASCADE', name='sermon_summary_sermonId_fkey'),
        PrimaryKeyConstraint('id', name='sermon_summary_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    sermonId: Mapped[int] = mapped_column(Integer, nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    startAt: Mapped[int] = mapped_column(Integer, nullable=False)
    endAt: Mapped[int] = mapped_column(Integer, nullable=False)
    summaryType: Mapped[str] = mapped_column(Enum('CHUNK', 'SERMON', name='SummaryType'), nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))

    sermon: Mapped['Sermon'] = relationship('Sermon', back_populates='sermon_summary')


class SermonTimeline(Base):
    __tablename__ = 'sermon_timeline'
    __table_args__ = (
        ForeignKeyConstraint(['sermonId'], ['public.sermon.id'], ondelete='CASCADE', onupdate='CASCADE', name='sermon_timeline_sermonId_fkey'),
        PrimaryKeyConstraint('id', name='sermon_timeline_pkey'),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    sermonId: Mapped[int] = mapped_column(Integer, nullable=False)
    startAt: Mapped[int] = mapped_column(Integer, nullable=False)
    endAt: Mapped[int] = mapped_column(Integer, nullable=False)
    text_: Mapped[str] = mapped_column('text', Text, nullable=False)
    confidence: Mapped[float] = mapped_column(Double(53), nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))

    sermon: Mapped['Sermon'] = relationship('Sermon', back_populates='sermon_timeline')


class SermonChunkVector(Base):
    __tablename__ = 'sermon_chunk_vector'
    __table_args__ = (
        ForeignKeyConstraint(['chunkId'], ['public.sermon_chunk.id'], ondelete='CASCADE', onupdate='CASCADE', name='sermon_chunk_vector_chunkId_fkey'),
        PrimaryKeyConstraint('id', name='sermon_chunk_vector_pkey'),
        Index('sermon_chunk_vector_chunkId_idx', 'chunkId'),
        Index('sermon_chunk_vector_chunkId_key', 'chunkId', unique=True),
        {'schema': 'public'}
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    chunkId: Mapped[int] = mapped_column(Integer, nullable=False)
    embedding: Mapped[list[float]] = mapped_column(Vector(1536), nullable=False)
    createdAt: Mapped[datetime.datetime] = mapped_column(TIMESTAMP(precision=3), nullable=False, server_default=text('CURRENT_TIMESTAMP'))

    sermon_chunk: Mapped['SermonChunk'] = relationship('SermonChunk', back_populates='sermon_chunk_vector')
