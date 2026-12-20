import asyncio
import json
from pathlib import Path
import edge_tts
from generate_vo import analyze_speech_window

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/audio/edge-tuned"
LINES = [
    ("s08_webcam", "Di sini kita coba kamera web untuk mengambil gambar rak sepatu, lalu sistem menampilkan hasil analisisnya.", "+3Hz"),
    ("s08_upload", "Kita juga bisa mengunggah gambar dari komputer. Setelah diproses, hasil klasifikasi akan muncul di halaman ini.", "-2Hz"),
    ("s08_night", "Saat pencahayaan berkurang, alurnya tetap sama. Kamera web dan ESP tiga dua mengambil gambar, kemudian sistem menampilkan hasil klasifikasi rak sepatu.", "+3Hz"),
]
async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    result = {}
    for ident, text, pitch in LINES:
        path = OUT / (ident + ".mp3")
        for attempt in range(4):
            try:
                await asyncio.wait_for(edge_tts.Communicate(text, "id-ID-ArdiNeural", pitch=pitch).save(str(path)), 20)
                if path.stat().st_size > 1000:
                    break
            except Exception as exc:
                print(ident, repr(exc), flush=True)
                await asyncio.sleep(1)
        else:
            raise RuntimeError(ident)
        result[ident] = {"file": "audio/edge-tuned/" + path.name, **analyze_speech_window(path)}
        print("OK", ident, flush=True)
    (ROOT / "src/data/demoSpeechManifest.json").write_text(json.dumps({"lines": result}, indent=2), encoding="utf-8")
if __name__ == "__main__":
    asyncio.run(main())
