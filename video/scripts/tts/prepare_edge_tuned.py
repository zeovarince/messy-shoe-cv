import concurrent.futures
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "src/data"
OUT = ROOT / "public/audio/edge-tuned"
FFMPEG = ROOT / "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"

def read(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    lines = {}
    for name in ("voAudioManifest.json", "skitAudioManifest.json"):
        for ident, entry in read(name)["lines"].items():
            if ident.startswith(("s00_", "s02_")):
                continue
            lines[ident] = entry
    shifts = {"hendrik": 0, "riel": 3, "raffi": -2, "pakmul": -4, "dosenlain": 0}
    def process(item):
        ident, entry = item
        src = ROOT / "public" / entry["file"]
        dest = OUT / (ident + ".mp3")
        shift = shifts.get(entry.get("speaker"), 0)
        if shift == 0:
            import shutil
            shutil.copyfile(src, dest)
        else:
            factor = 2 ** (shift / 12)
            filt = f"aresample=24000,asetrate={round(24000*factor)},aresample=24000,atempo={1/factor:.8f}"
            subprocess.run([str(FFMPEG), "-v", "error", "-y", "-i", str(src), "-af", filt,
                "-ar", "24000", "-b:a", "48k", str(dest)], check=True)
        return ident, {**entry, "file": "audio/edge-tuned/" + dest.name}
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        result = dict(pool.map(process, lines.items()))
    (DATA / "edgeSpeechManifest.json").write_text(
        json.dumps({"lines": result}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Prepared", len(result), "lines", flush=True)

if __name__ == "__main__":
    main()
