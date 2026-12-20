import asyncio
import json
from pathlib import Path

import edge_tts
from generate_vo import analyze_speech_window, apply_pronunciation, compile_pronunciation

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "src/data"
OUT = ROOT / "public/audio/edge-v3"
PROFILES = {
    "hendrik": ("id-ID-ArdiNeural", "+8%", "+0Hz"),
    "riel": ("en-US-AndrewMultilingualNeural", "+4%", "+3Hz"),
    "raffi": ("en-US-BrianMultilingualNeural", "+2%", "-2Hz"),
    "pakmul": ("ms-MY-OsmanNeural", "-8%", "-5Hz"),
    "dosenlain": ("id-ID-GadisNeural", "+8%", "+0Hz"),
}

def read(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))

async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    patterns = compile_pronunciation(read("pronunciation.json").get("map", {}))
    lines = []
    for scene_id, scene in read("voScript.json")["scenes"].items():
        if scene_id in ("S00", "S02"):
            continue
        for line in scene["lines"]:
            lines.append((line["id"], line["text"], line.get("speaker", scene["speaker"])))
    for line in read("skitScript.json")["lines"]:
        lines.append((line["id"], line["text"], line["speaker"]))
    lines.extend([
        ("s08_webcam", "Di sini kita coba kamera web untuk mengambil gambar rak sepatu, lalu sistem menampilkan hasil analisisnya.", "riel"),
        ("s08_upload", "Kita juga bisa mengunggah gambar dari komputer. Setelah diproses, hasil klasifikasi akan muncul di halaman ini.", "raffi"),
        ("s08_night", "Saat pencahayaan berkurang, alurnya tetap sama. Kamera web dan ESP tiga dua mengambil gambar, kemudian sistem menampilkan hasil klasifikasi rak sepatu.", "riel"),
    ])
    semaphore = asyncio.Semaphore(5)
    results = {}
    async def generate(item):
        ident, text, speaker = item
        voice, rate, pitch = PROFILES[speaker]
        path = OUT / (ident + ".mp3")
        async with semaphore:
            if not path.exists() or path.stat().st_size < 1000:
                for attempt in range(5):
                    try:
                        await asyncio.wait_for(edge_tts.Communicate(
                            apply_pronunciation(text, patterns), voice, rate=rate, pitch=pitch
                        ).save(str(path)), 50)
                        if path.stat().st_size > 1000:
                            break
                    except Exception as exc:
                        print(ident, repr(exc), flush=True)
                    await asyncio.sleep(1 + attempt)
                else:
                    raise RuntimeError("TTS gagal: " + ident)
            window = analyze_speech_window(path)
            results[ident] = {"file": "audio/edge-v3/" + path.name, **window, "speaker": speaker}
            print("OK", ident, flush=True)
    await asyncio.gather(*(generate(item) for item in lines))
    (DATA / "edgeSpeechManifest.json").write_text(
        json.dumps({"lines": results}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

if __name__ == "__main__":
    asyncio.run(main())
