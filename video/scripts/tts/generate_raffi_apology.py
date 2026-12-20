import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts
from generate_vo import analyze_speech_window

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'public/audio/edge-tuned'
FF=ROOT/'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'
async def main():
    raw=OUT/'raffi_b5_apology_raw.mp3'
    dest=OUT/'raffi_b5_apology.mp3'
    for attempt in range(5):
        try:
            await asyncio.wait_for(edge_tts.Communicate(
                'Maaf, Pak Mulab. Saya tidak menegur teman saya.', 'id-ID-ArdiNeural'
            ).save(str(raw)),35)
            if raw.stat().st_size>1000: break
        except Exception as exc:
            print(repr(exc),flush=True)
            await asyncio.sleep(2)
    else: raise RuntimeError('Gagal membuat suara Raffi')
    factor=2**(-2/12)
    subprocess.run([str(FF),'-v','error','-y','-i',str(raw),'-af',
        f'aresample=24000,asetrate={round(24000*factor)},aresample=24000,atempo={1/factor:.8f}',
        '-ar','24000','-b:a','48k',str(dest)],check=True)
    path=ROOT/'src/data/edgeSpeechManifest.json'
    manifest=json.loads(path.read_text(encoding='utf8'))
    manifest['lines']['raffi_b5_apology']={'file':'audio/edge-tuned/'+dest.name,
        **analyze_speech_window(dest),'speaker':'raffi','text':'Maaf, Pak Mulab. Saya tidak menegur teman saya.'}
    path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print('Suara Raffi siap',flush=True)
if __name__=='__main__': asyncio.run(main())
