import {Audio, Sequence, staticFile} from 'remotion';
import {VO_SCENES, SCENE_SEQUENCE, type VoSceneId} from '../data/voTimings';
import {SKIT_TIMELINE, SKIT_AUDIO_MANIFEST} from '../data/skitTimings';
import {VOICE_MODE, ACTIVE_LINES} from '../data/recordedAudio';

export const RecordedSpeech: React.FC = () => <>
  {SCENE_SEQUENCE.map(scene => {
    if (scene.id === 'S01B') return <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames} name="Dialog skit">
      {SKIT_TIMELINE.lines.map(line => {
        const entry=VOICE_MODE==='edge' ? SKIT_AUDIO_MANIFEST.lines[line.id] : ACTIVE_LINES[line.id];
        if (!entry) return null;
        const frames=Math.min(Math.ceil(entry.durationSec*30),scene.durationInFrames-line.audioFromFrame);
        if (frames<1) return null;
        return <Sequence key={line.id} from={line.audioFromFrame} durationInFrames={frames}><Audio src={staticFile(entry.file)} volume={1} /></Sequence>;
      })}
    </Sequence>;
    const timing=VO_SCENES[scene.id as VoSceneId];
    if (!timing || scene.id==='S00' || scene.id==='S02') return null;
    return <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames} name={'Narasi '+scene.id}>
      {timing.lines.map(line => {
        const entry=ACTIVE_LINES[line.id];
        const file=VOICE_MODE==='edge' ? line.audioSrc : entry?.file;
        const duration=VOICE_MODE==='edge' ? line.audioDurationInFrames : entry ? Math.ceil(entry.durationSec*30) : 0;
        const frames=Math.min(duration,scene.durationInFrames-line.audioFromFrame);
        if (!file || frames<1) return null;
        return <Sequence key={line.id} from={line.audioFromFrame} durationInFrames={frames}><Audio src={staticFile(file)} volume={1} /></Sequence>;
      })}
    </Sequence>;
  })}
</>;

