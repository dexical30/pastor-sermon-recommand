
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import yt_dlp


@dataclass
class ProcessYTDLPOptions:
    download_path: str
    youtube_url: str


class ProcessYTDLPDownload:
    def __init__(self, options: ProcessYTDLPOptions):
        self.options = options

    def process(self) -> str:
        return self.download()

    def download(self) -> str:
        destination = Path(self.options.download_path)
        destination.parent.mkdir(parents=True, exist_ok=True)

        ydl_opts = {
            "format": "bestaudio/best",
            "outtmpl": f"{str(destination)}.%(ext)s",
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

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([self.options.youtube_url])

        return str(destination)
