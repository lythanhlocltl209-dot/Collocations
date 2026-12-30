#!/usr/bin/env python3
"""
Tự động sinh file audio MP3 đọc sẵn cho toàn bộ 305+ collocation trong src/data/collocations.ts
bằng thư viện edge-tts (Microsoft Neural TTS, miễn phí, chất lượng cao).

Cách cài đặt & chạy:
  pip install edge-tts
  python3 scripts/generate-audio.py
  # Hoặc chọn giọng Mỹ:
  python3 scripts/generate-audio.py --voice en-US-AriaNeural
  # Ghi đè các file cũ:
  python3 scripts/generate-audio.py --force

Đầu ra:
  public/audio/expr/<id>.mp3  (phát âm cụm collocation)
  public/audio/ex/<id>.mp3    (phát âm câu ví dụ)
"""

import argparse
import asyncio
import json
import re
import sys
from pathlib import Path

try:
    import edge_tts
except ImportError:
    print(
        "Thiếu thư viện edge-tts. Hãy cài đặt trước bằng lệnh:\n  pip install edge-tts",
        file=sys.stderr,
    )
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "src" / "data" / "collocations.ts"
EXPR_DIR = ROOT / "public" / "audio" / "expr"
EX_DIR = ROOT / "public" / "audio" / "ex"

SUPPORTED_VOICES = [
    "en-GB-SoniaNeural",
    "en-US-AriaNeural",
    "en-GB-RyanNeural",
    "en-US-GuyNeural",
]


def parse_collocations(ts_path: Path) -> list[tuple[str, str, str]]:
    """Trích xuất (id, expression, example_sentence) từ RAW_COLLOCATIONS trong collocations.ts."""
    content = ts_path.read_text(encoding="utf-8")
    match = re.search(
        r"const\s+RAW_COLLOCATIONS\s*:\s*RawTuple\[\]\s*=\s*(\[[\s\S]*?\n\]);",
        content,
    )
    if not match:
        raise RuntimeError("Không tìm thấy mảng RAW_COLLOCATIONS trong src/data/collocations.ts")

    raw_json = match.group(1)
    # Loại bỏ dấu phẩy thừa cuối mảng nếu có
    raw_json = re.sub(r",(\s*[\]}])", r"\1", raw_json)
    rows = json.loads(raw_json)

    items: list[tuple[str, str, str]] = []
    for row in rows:
        if not isinstance(row, list) or len(row) < 5:
            continue
        col_id = str(row[0]).strip()
        expression = str(row[1]).strip()
        example_sentence = str(row[4]).strip()
        if col_id and expression:
            items.append((col_id, expression, example_sentence))
    return items


async def synthesize_one(
    sem: asyncio.Semaphore,
    text: str,
    out_path: Path,
    voice: str,
    rate: str,
    force: bool,
) -> str:
    if out_path.exists() and out_path.stat().st_size > 200 and not force:
        return "skipped"

    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
                await communicate.save(str(out_path))
                return "generated"
            except Exception as exc:
                if attempt == 2:
                    print(f"  [LỖI] {out_path.name}: {exc}", file=sys.stderr)
                    return "failed"
                await asyncio.sleep(1.0 * (attempt + 1))
    return "failed"


async def run(voice: str, rate: str, concurrency: int, force: bool, limit: int | None):
    EXPR_DIR.mkdir(parents=True, exist_ok=True)
    EX_DIR.mkdir(parents=True, exist_ok=True)

    items = parse_collocations(DATA_FILE)
    if limit is not None and limit > 0:
        items = items[:limit]

    print(f"Tìm thấy {len(items)} cụm từ trong {DATA_FILE.relative_to(ROOT)}")
    print(f"Giọng đọc: {voice} | Tốc độ: {rate} | Song song: {concurrency}")

    sem = asyncio.Semaphore(concurrency)
    tasks = []
    for col_id, expression, example in items:
        tasks.append(
            synthesize_one(sem, expression, EXPR_DIR / f"{col_id}.mp3", voice, rate, force)
        )
        if example:
            tasks.append(
                synthesize_one(sem, example, EX_DIR / f"{col_id}.mp3", voice, rate, force)
            )

    results = await asyncio.gather(*tasks)
    gen = results.count("generated")
    skip = results.count("skipped")
    fail = results.count("failed")
    print(f"Hoàn tất! Tạo mới: {gen} | Bỏ qua (đã có): {skip} | Lỗi: {fail}")
    print(f"Thư mục đầu ra:\n  - {EXPR_DIR}\n  - {EX_DIR}")


def main():
    parser = argparse.ArgumentParser(
        description="Sinh sẵn file MP3 phát âm cho Collocation Master bằng edge-tts"
    )
    parser.add_argument(
        "--voice",
        default="en-GB-SoniaNeural",
        help=f"Giọng neural (mặc định: en-GB-SoniaNeural; gợi ý: {', '.join(SUPPORTED_VOICES)})",
    )
    parser.add_argument(
        "--rate",
        default="-5%",
        help="Tốc độ đọc edge-tts (mặc định: -5% rõ ràng dễ nghe)",
    )
    parser.add_argument(
        "--concurrency",
        type=int,
        default=6,
        help="Số luồng tạo file song song (mặc định: 6)",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Ghi đè lại toàn bộ file MP3 kể cả file đã tồn tại",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Giới hạn số cụm từ để chạy thử nhanh (vd: --limit 10)",
    )
    args = parser.parse_args()
    asyncio.run(run(args.voice, args.rate, args.concurrency, args.force, args.limit))


if __name__ == "__main__":
    main()
