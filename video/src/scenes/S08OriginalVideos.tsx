import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ACTIVE_LINES} from '../data/recordedAudio';

const clips = [
  {file:'footage/demowebcam.mp4', title:'Demo webcam', frames:532, voice:'s08_webcam'},
  {file:'footage/demogambar.mp4', title:'Demo unggah gambar', frames:615, voice:'s08_upload'},
];
export const S08OriginalVideos: React.FC = () => {
  const frame=useCurrentFrame();
  const index=frame<clips[0].frames?0:1;
  return <AbsoluteFill style={{background:'#080f1c'}}>
    {clips.map((clip,i) => <Sequence key={clip.file} from={i===0?0:clips[0].frames} durationInFrames={clip.frames}>
      <OffthreadVideo src={staticFile(clip.file)} volume={1} style={{width:'100%',height:'100%',objectFit:'contain'}} />
      {ACTIVE_LINES[clip.voice] && <Sequence from={15} durationInFrames={Math.min(clip.frames - 15, Math.ceil(ACTIVE_LINES[clip.voice].durationSec * 30))}>
        <Audio src={staticFile(ACTIVE_LINES[clip.voice].file)} volume={1}/>
      </Sequence>}
    </Sequence>)}
    <div style={{position:'absolute',left:28,top:24,padding:'10px 17px',borderRadius:10,background:'rgba(8,15,28,0.78)',color:'#dff8f1',fontFamily:'Arial',fontSize:20,fontWeight:700}}>
      REKAMAN ASLI · {clips[index].title.toUpperCase()}
    </div>
  </AbsoluteFill>;
};

