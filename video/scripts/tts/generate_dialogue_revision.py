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
    script=json.loads((ROOT/'src/data/skitScript.json').read_text(encoding='utf8'))
    path=ROOT/'src/data/edgeSpeechManifest.json'
    manifest=json.loads(path.read_text(encoding='utf8'))
    ids=['pakmul_b5_task','pakmul_b5_l3','raffi_b6_l1']
    for line in script['lines']:
        if line['id'] not in ids: continue
        ident=line['id']
        raw=OUT/(ident+'_new_raw.mp3')
        dest=OUT/(ident+'_new.mp3')
        for attempt in range(5):
            try:
                await asyncio.wait_for(edge_tts.Communicate(line['text'],'id-ID-ArdiNeural').save(str(raw)),35)
                if raw.stat().st_size>1000: break
            except Exception as exc:
                print(ident,repr(exc),flush=True)
                await asyncio.sleep(2)
        else: raise RuntimeError(ident)
        shift=-4 if line['speaker']=='pakmul' else -2
        factor=2**(shift/12)
        subprocess.run([str(FF),'-v','error','-y','-i',str(raw),'-af',
            f'aresample=24000,asetrate={round(24000*factor)},aresample=24000,atempo={1/factor:.8f}',
            '-ar','24000','-b:a','48k',str(dest)],check=True)
        manifest['lines'][ident]={'file':'audio/edge-tuned/'+dest.name,
            **analyze_speech_window(dest),'speaker':line['speaker'],'text':line['text']}
        print('OK',ident,flush=True)
    path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
if __name__=='__main__': asyncio.run(main())
