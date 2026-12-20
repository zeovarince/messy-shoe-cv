import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts
from generate_vo import analyze_speech_window

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'public/audio/edge-tuned'
FF=ROOT/'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'
LINES=[
    'Pertama, citra rak sepatu diambil dari kamera dan disiapkan sebagai masukan model.',
    'Selanjutnya, YOLO memproses ciri visual pada citra untuk membedakan kondisi rak.',
    'Model klasifikasi menghasilkan label rapi atau berantakan beserta nilai keyakinannya. Hasil ini diteruskan ke sistem.'
]
async def main():
    result=[]
    for i,text in enumerate(LINES):
        raw=OUT/f'flow_{i}_raw.mp3'
        dest=OUT/f'flow_{i}.mp3'
        for attempt in range(5):
            try:
                await asyncio.wait_for(edge_tts.Communicate(text,'id-ID-ArdiNeural').save(str(raw)),35)
                if raw.stat().st_size>1000: break
            except Exception as exc:
                print(repr(exc),flush=True)
                await asyncio.sleep(2)
        else: raise RuntimeError('Gagal membuat narasi alur')
        factor=2**(3/12)
        subprocess.run([str(FF),'-v','error','-y','-i',str(raw),'-af',
            f'aresample=24000,asetrate={round(24000*factor)},aresample=24000,atempo={1/factor:.8f}',
            '-ar','24000','-b:a','48k',str(dest)],check=True)
        result.append({'file':'audio/edge-tuned/'+dest.name,'text':text,**analyze_speech_window(dest)})
        print('OK',i,flush=True)
    (ROOT/'src/data/flowNarration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
if __name__=='__main__': asyncio.run(main())
