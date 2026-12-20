import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {datasetImg} from '../../theme';
import manifest from '../../data/datasetManifest.json';
import {ACTIVE_LINES} from '../../data/recordedAudio';

export const NIGHT_DEMO_FRAMES = 360;

export const StageNightDataset: React.FC = () => {
  const frame = useCurrentFrame();
  const esp = frame >= 180;
  const index = Math.floor((frame % 180) / 90) === 0 ? 0 : 3;
  const label = manifest.images[index]?.label === 'rapi' ? 'Rapi' : 'Berantakan';
  const image = staticFile(datasetImg(esp ? 'esp32_night' : 'night', index));
  const voice = ACTIVE_LINES.s08_night;
  const panel: React.CSSProperties = {
    flex: 1, border: '1px solid #e3e3eb', borderRadius: 18, background: '#fff',
    boxShadow: '0 8px 24px #29204a12', padding: 30, minWidth: 0,
  };
  const tab = (active: boolean): React.CSSProperties => ({
    padding: '13px 22px', borderRadius: 10, fontSize: 22, fontWeight: 700,
    background: active ? '#5145d9' : '#f0eff7', color: active ? '#fff' : '#47445c',
  });
  const photo = {width: '100%', height: '100%', objectFit: 'contain' as const};
  return <AbsoluteFill style={{background: '#f5f4fa', color: '#24223a', fontFamily: 'Arial, sans-serif'}}>
    <div style={{height: 88, background: '#fff', borderBottom: '1px solid #e2e0eb',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 76px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{width: 46, height: 46, borderRadius: 12, background: '#5145d9', color: '#fff',
          display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 800}}>S</div>
        <div style={{fontSize: 30, fontWeight: 800}}>ShoeSense <span style={{fontSize: 19, color: '#77718c', fontWeight: 500}}>Computer Vision</span></div>
      </div>
      <div style={{borderRadius: 30, background: '#eeebff', color: '#5145d9', fontSize: 18, fontWeight: 700, padding: '10px 20px'}}>Model aktif</div>
    </div>
    <div style={{padding: '36px 76px 0'}}>
      <div style={{fontSize: 38, fontWeight: 800, letterSpacing: -1}}>Analisis Rak Sepatu</div>
      <div style={{fontSize: 22, color: '#69667d', marginTop: 8}}>Ambil gambar dan lihat hasil klasifikasi</div>
      <div style={{display: 'flex', gap: 26, marginTop: 27}}>
        <div style={panel}>
          <div style={{fontSize: 29, fontWeight: 800, marginBottom: 22}}>1 &nbsp; Ambil Gambar</div>
          <div style={{display: 'flex', gap: 10, marginBottom: 20}}>
            <span style={tab(false)}>Unggah</span><span style={tab(!esp)}>Kamera</span><span style={tab(esp)}>ESP32-CAM</span>
          </div>
          <div style={{height: 390, borderRadius: 12, background: '#171824', overflow: 'hidden'}}><Img src={image} style={photo}/></div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 21}}>
            <div style={tab(true)}>Jepret &amp; Analisis</div>
            <span style={{fontSize: 20, color: '#39765b'}}>● Kamera siap</span>
          </div>
        </div>
        <div style={panel}>
          <div style={{fontSize: 29, fontWeight: 800, marginBottom: 22}}>2 &nbsp; Hasil Analisis</div>
          <div style={{height: 390, borderRadius: 12, background: '#171824', overflow: 'hidden'}}><Img src={image} style={photo}/></div>
          <div style={{marginTop: 22, padding: '15px 20px', borderRadius: 12,
            background: label === 'Rapi' ? '#e6f6ed' : '#fff0e9', color: label === 'Rapi' ? '#226441' : '#9a4329',
            fontSize: 25, fontWeight: 800}}>Klasifikasi · {label}</div>
        </div>
      </div>
    </div>
    {voice && <Sequence from={12} durationInFrames={Math.min(340, Math.ceil(voice.durationSec * 30))}>
      <Audio src={staticFile(voice.file)} volume={1}/>
    </Sequence>}
  </AbsoluteFill>;
};
