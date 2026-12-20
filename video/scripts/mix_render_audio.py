import json
import io
import subprocess
import wave
from pathlib import Path
import numpy as np

root = Path(__file__).resolve().parents[1]
ffmpeg = root / "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
rate = 24000
def decode(path):
    result = subprocess.run([str(ffmpeg), "-v", "error", "-i", str(path), "-vn", "-ac", "1",
        "-ar", str(rate), "-c:a", "pcm_s16le", "-f", "wav", "pipe:1"], stdout=subprocess.PIPE, check=True)
    with wave.open(io.BytesIO(result.stdout), "rb") as handle:
        return np.frombuffer(handle.readframes(handle.getnframes()), dtype="<i2").astype("float32") / 32768
base = decode(root / "out/MataKeduaUntukLab-3D-v2.mp4").copy()
timeline = json.loads((root / "out/audio-timeline.json").read_text(encoding="utf8"))
for event in timeline["events"]:
    audio = decode(root / "public" / event["file"])
    start = round(event["frame"] / 30 * rate)
    length = min(len(audio), len(base) - start)
    if length > 0:
        base[start:start+length] += audio[:length] * 0.9
peak = max(1, float(np.max(np.abs(base))) / 0.96)
with wave.open(str(root / "out/mixed-speech.wav"), "wb") as handle:
    handle.setnchannels(1)
    handle.setsampwidth(2)
    handle.setframerate(rate)
    handle.writeframes((np.clip(base / peak, -1, 1) * 32767).astype("<i2").tobytes())
subprocess.run([str(ffmpeg), "-v", "error", "-y", "-i", str(root / "out/MataKeduaUntukLab-3D-v2.mp4"),
    "-i", str(root / "out/mixed-speech.wav"), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(root / "out/MataKeduaUntukLab-3D-v3-audio.mp4")], check=True)
print("Mixed", len(timeline["events"]), "speech clips", flush=True)
