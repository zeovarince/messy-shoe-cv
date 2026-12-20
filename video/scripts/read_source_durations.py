import json, struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def boxes(f, start, end):
    pos = start
    while pos + 8 <= end:
        f.seek(pos)
        size, kind = struct.unpack(">I4s", f.read(8))
        header = 8
        if size == 1:
            size = struct.unpack(">Q", f.read(8))[0]
            header = 16
        elif size == 0:
            size = end - pos
        if size < header or pos + size > end:
            raise ValueError("Invalid MP4 box")
        yield kind, pos + header, pos + size
        pos += size

def duration(path):
    with path.open("rb") as f:
        end = path.stat().st_size
        for kind, start, stop in boxes(f, 0, end):
            if kind != b"moov":
                continue
            for child, a, b in boxes(f, start, stop):
                if child == b"mvhd":
                    f.seek(a)
                    data = f.read(min(32, b-a))
                    if data[0] == 1:
                        scale, ticks = struct.unpack_from(">IQ", data, 20)
                    else:
                        scale, ticks = struct.unpack_from(">II", data, 12)
                    if not scale or not ticks:
                        raise ValueError("Missing duration")
                    return {"ticks": ticks, "timescale": scale}
    raise ValueError("Missing movie header")

result = {name: duration(ROOT / "public" / "footage" / filename) for name, filename in
          [("S00", "pembukaan.mp4"), ("S02", "raffi_latar_belakang.mp4")]}
out = ROOT / "src" / "data" / "sourceVideoDurations.json"
out.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
print(result)

