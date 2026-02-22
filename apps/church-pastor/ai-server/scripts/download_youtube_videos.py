#!/usr/bin/env python3
"""
YouTube 플레이리스트 ID를 받아:
1. 플레이리스트 영상 목록 조회
2. 각 영상 오디오 다운로드 (실패 시 스킵)
3. Whisper로 전사 후 JSON 저장
4. temp/result.md 에 변환 결과 리포트 작성

폴더 구조: /temp/<video_id>/ 에 meta.csv, audio.mp3, whisper.json
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import re
from pathlib import Path
from typing import Any

import whisper
import yt_dlp


# --- process_ytdlp_download.py 참고: 동일 오디오 옵션 ---
def _ydl_audio_opts(out_path: str) -> dict:
    return {
        "format": "bestaudio/best",
        "outtmpl": out_path,
        "postprocessors": [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": "192",
            }
        ],
        "quiet": True,
        "no_warnings": True,
    }


def normalize_playlist_id(playlist_id_or_url: str) -> str:
    s = playlist_id_or_url.strip()
    m = re.search(r"[?&]list=([a-zA-Z0-9_-]+)", s)
    if m:
        return m.group(1)
    if re.match(r"^[a-zA-Z0-9_-]+$", s):
        return s
    raise ValueError(f"플레이리스트 ID 또는 URL을 입력해 주세요: {playlist_id_or_url}")


def get_playlist_entries(playlist_url: str) -> list[dict[str, Any]]:
    """플레이리스트 내 영상 목록 추출 (id, title, url)."""
    ydl_opts = {
        "extract_flat": "in_playlist",
        "quiet": True,
        "no_warnings": True,
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(playlist_url, download=False)
    if not info or "entries" not in info:
        return []
    entries = []
    for e in info["entries"]:
        if not e:
            continue
        vid = e.get("id")
        if not vid:
            url = e.get("url") or ""
            vid = re.search(r"(?:v=|/)([a-zA-Z0-9_-]{11})(?:&|$|/)", url)
            vid = vid.group(1) if vid else None
        if not vid:
            continue
        entries.append({
            "id": vid,
            "title": e.get("title") or "",
            "url": e.get("url") or f"https://www.youtube.com/watch?v={vid}",
        })
    return entries


def download_audio(video_url: str, output_mp3_path: Path) -> bool:
    """단일 영상 오디오 다운로드 → output_mp3_path.mp3. 성공 여부 반환."""
    # outtmpl은 확장자 제외 경로 (postprocess 후 .mp3 로 저장)
    out_base = str(output_mp3_path.with_suffix(""))
    opts = _ydl_audio_opts(out_base + ".%(ext)s")
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            ydl.download([video_url])
        return output_mp3_path.exists()
    except Exception:
        return False


def write_meta_csv(meta_path: Path, title: str) -> None:
    """meta.csv 에 key,value 로 title, 영상제목 저장."""
    with open(meta_path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["key", "value"])
        w.writerow(["title", title])


def transcribe_and_save(
    audio_path: Path,
    whisper_json_path: Path,
    model: Any,
    language: str,
) -> bool:
    """Whisper 전사 후 whisper.json 저장. 성공 여부 반환."""
    try:
        result = model.transcribe(
            str(audio_path),
            language=language,
            verbose=False,
            initial_prompt="이 음성은 교회 설교이며 시편, 창세기, 마태복음 같은 성경단어나 구절이 자주 등장합니다.",
        )
        # numpy 등 JSON 비직렬화 가능 타입 처리
        def _to_serializable(obj: Any) -> Any:
            if hasattr(obj, "item"):
                return obj.item()
            if isinstance(obj, dict):
                return {k: _to_serializable(v) for k, v in obj.items()}
            if isinstance(obj, (list, tuple)):
                return [_to_serializable(x) for x in obj]
            return obj

        out = _to_serializable(result)
        with open(whisper_json_path, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=2)
        return True
    except Exception:
        return False


def run(
    playlist_id_or_url: str,
    base_dir: str,
    whisper_model: str = "base",
    language: str = "ko",
) -> tuple[list[str], list[tuple[str, str]]]:
    """
    플레이리스트 전체에 대해 다운로드 + Whisper 전사 수행.
    Returns: (성공한 video_id 목록, (video_id, 에러메시지) 실패 목록)
    """
    pid = normalize_playlist_id(playlist_id_or_url)
    playlist_url = f"https://www.youtube.com/playlist?list={pid}"

    entries = get_playlist_entries(playlist_url)
    if not entries:
        raise ValueError("플레이리스트에서 영상을 찾을 수 없습니다.")

    base = Path(base_dir)
    base.mkdir(parents=True, exist_ok=True)

    success_ids: list[str] = []
    failures: list[tuple[str, str]] = []  # (video_id, error_message)

    print("Whisper 모델 로딩:", whisper_model)
    model = whisper.load_model(whisper_model)

    for i, entry in enumerate(entries, 1):
        video_id = entry["id"]
        title = entry["title"]
        url = entry["url"]
        video_dir = base / video_id
        video_dir.mkdir(parents=True, exist_ok=True)
        audio_path = video_dir / "audio.mp3"
        meta_path = video_dir / "meta.csv"
        whisper_path = video_dir / "whisper.json"

        print(f"[{i}/{len(entries)}] {video_id} - {title[:50]}...")

        try:
            # 1) 오디오 다운로드
            if not download_audio(url, audio_path):
                failures.append((video_id, "오디오 다운로드 실패"))
                continue

            # 2) meta.csv
            write_meta_csv(meta_path, title)

            # 3) Whisper 전사
            if not transcribe_and_save(audio_path, whisper_path, model, language):
                failures.append((video_id, "Whisper 전사 실패"))
                continue

            success_ids.append(video_id)
        except Exception as e:
            failures.append((video_id, str(e)))

    return success_ids, failures


def write_result_md(base_dir: str, success_ids: list[str], failures: list[tuple[str, str]], playlist_id: str) -> None:
    """temp/result.md 에 변환 결과 리포트 작성."""
    base = Path(base_dir)
    report_path = base / "result.md"
    total = len(success_ids) + len(failures)

    lines = [
        "# 플레이리스트 변환 결과",
        "",
        f"- **플레이리스트 ID**: `{playlist_id}`",
        f"- **총 영상 수**: {total}",
        f"- **성공**: {len(success_ids)}",
        f"- **실패**: {len(failures)}",
        "",
        "## 성공 목록",
        "",
    ]
    for vid in success_ids:
        lines.append(f"- `{vid}`")
    lines.extend(["", "## 실패 목록", ""])
    for vid, err in failures:
        lines.append(f"- `{vid}`: {err}")
    lines.append("")

    report_path.parent.mkdir(parents=True, exist_ok=True)
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"리포트 저장: {report_path}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="YouTube 플레이리스트: 영상 목록 조회 → 오디오 다운로드 → Whisper 전사 → result.md 리포트"
    )
    parser.add_argument(
        "playlist",
        help="플레이리스트 ID 또는 URL",
    )
    parser.add_argument(
        "-o",
        "--output",
        default=None,
        help="기준 디렉터리 (기본: TEMP_PATH 또는 ./temp). 각 영상은 <output>/<video_id>/ 에 저장",
    )
    parser.add_argument(
        "--whisper-model",
        default="base",
        help="Whisper 모델 (default: base)",
    )
    parser.add_argument(
        "--language",
        default="ko",
        help="Whisper 언어 (default: ko)",
    )
    args = parser.parse_args()

    base_dir = args.output or os.getenv("TEMP_PATH", "./temp")

    try:
        success_ids, failures = run(
            args.playlist,
            base_dir=base_dir,
            whisper_model=args.whisper_model,
            language=args.language,
        )
        pid = normalize_playlist_id(args.playlist)
        write_result_md(base_dir, success_ids, failures, pid)
        print(f"완료: 성공 {len(success_ids)}, 실패 {len(failures)}")
    except ValueError as e:
        print(f"오류: {e}")
        raise SystemExit(1)
    except Exception as e:
        print(f"실패: {e}")
        raise SystemExit(1)


if __name__ == "__main__":
    main()
