from __future__ import annotations

from dataclasses import dataclass
import os
from typing import Generator
from contextlib import contextmanager

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker


@dataclass
class DatabaseOptions:
    host: str | None = None
    port: int | None = None
    user: str | None = None
    database: str | None = None
    password: str | None = None


def _env_or_default(value: str | None, env_key: str, default: str | None = None) -> str | None:
    return value if value is not None else os.getenv(env_key, default)


def build_database_url(options: DatabaseOptions | None = None) -> str:
    options = options or DatabaseOptions()
    host = _env_or_default(options.host, "DATABASE_HOST", "localhost")
    port = _env_or_default(str(options.port) if options.port else None, "DATABASE_PORT", "5432")
    database = _env_or_default(options.database, "DATABASE_NAME", "churchpastor")
    user = _env_or_default(options.user, "DATABASE_USER", "churchpastor")
    password = _env_or_default(options.password, "DATABASE_PASSWORD", "churchpastor")
    return f"postgresql+psycopg2://{user}:{password}@{host}:{port}/{database}"


def create_session_factory(options: DatabaseOptions | None = None) -> sessionmaker[Session]:
    engine = create_engine(build_database_url(options))
    # expire_on_commit=False 로 설정하여, commit 이후에도 로드된 ORM 인스턴스의 속성에
    # 접근할 때 세션이 필요하지 않도록 한다. (DetachedInstanceError 방지)
    return sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
        expire_on_commit=False,
        future=True,
    )


@contextmanager
def session_scope(
    session_factory: sessionmaker[Session],
) -> Generator[Session, None, None]:
    session = session_factory()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
