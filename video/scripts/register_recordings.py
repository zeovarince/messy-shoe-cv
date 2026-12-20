"""Register human voice recordings named after script line IDs.

Place files such as s03_l1.wav or hendrik_b2_l1.wav in
assets/recorded-voices, then run this script from the video directory.
"""
from pathlib import Path
import json, shutil, subprocess
root=Path(__file__).resolve().parents[1]
source=root/'assets'/'recorded-voices'
target=root/'public'/'audio'/'recorded'
target.mkdir(parents=True,exist_ok=True)
source.mkdir(parents=True,exist_ok=True)
vo=json.loads((root/'src/data/voScript.json').read_text(encoding='utf-8-sig'))
skit=json.loads((root/'src/data/skitScript.json').read_text(encoding='utf-8-sig'))
ids={line['id'] for scene in vo['scenes'].values() for line in scene['lines']} | {line['id'] for line in skit['lines']}
probe=root/'node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe'
entries={}
for f in sorted(source.iterdir()):
 if f.suffix.lower() not in ('.wav','.mp3','.m4a','.aac','.ogg') or f.stem not in ids: continue
 if f.stem in entries: raise ValueError('Duplicate line: '+f.stem)
 info=json.loads(subprocess.check_output([str(probe),'-v','error','-show_entries','format=duration','-of','json',str(f)],text=True))
 dur=float(info['format']['duration'])
 if dur<=0: raise ValueError('Invalid duration: '+str(f))
 dest=target/f.name
 shutil.copy2(f,dest)
 entries[f.stem]={'file':'audio/recorded/'+f.name,'durationSec':dur,'speechStartSec':0,'speechDurationSec':dur}
(root/'src/data/recordedAudioManifest.json').write_text(json.dumps({'lines':entries},indent=2)+'\n',encoding='utf-8')
print('Registered',len(entries),'recorded lines')

