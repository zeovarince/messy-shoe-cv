import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts
from generate_vo import analyze_speech_window

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "src/data"
OUT = ROOT / "public/audio/edge-tuned"
FF = ROOT / "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
IDS = ["dosenlain_b3_l1", "pakmul_b3_l1", "pakmul_b4_l3", "pakmul_b5_l2"]

async def main():
    script = json.loads((DATA / "skitScript.json").read_text(encoding="utf8"))
    manifest = json.loads((DATA / "edgeSpeechManifest.json").read_text(encoding="utf8"))
    for line in script["lines"]:
        if line["id"] not in IDS:
            continue
        ident = line["id"]
        raw = OUT / (ident + "-revision-raw.mp3")
        dest = OUT / (ident + "-revision.mp3")
        voice = "id-ID-GadisNeural" if line["speaker"] == "dosenlain" else "id-ID-ArdiNeural"
        for attempt in range(5):
            try:
                await asyncio.wait_for(edge_tts.Communicate(line["text"], voice).save(str(raw)), 35)
                if raw.stat().st_size > 1000:
                    break
            except Exception as exc:
                print(ident, repr(exc), flush=True)
                await asyncio.sleep(2)
        else:
            raise RuntimeError(ident)
        if line["speaker"] == "pakmul":
            factor = 2 ** (-4 / 12)
            subprocess.run([str(FF), "-v", "error", "-y", "-i", str(raw), "-af",
                f"aresample=24000,asetrate={round(24000*factor)},aresample=24000,atempo={1/factor:.8f}",
                "-ar", "24000", "-b:a", "48k", str(dest)], check=True)
        else:
            import shutil
            shutil.copyfile(raw, dest)
        manifest["lines"][ident] = {"file": "audio/edge-tuned/" + dest.name,
            **analyze_speech_window(dest), "speaker": line["speaker"], "text": line["text"]}
        print("OK", ident, flush=True)
    (DATA / "edgeSpeechManifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf8")

if __name__ == "__main__":
    asyncio.run(main())
