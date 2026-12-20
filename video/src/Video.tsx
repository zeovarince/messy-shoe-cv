import {RecordedSpeech} from './components/RecordedSpeech';
import type {ReactNode} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {SCENE_SEQUENCE} from './data/voTimings';
import {COLORS, FONT} from './theme';
import {S00ColdOpen} from './scenes/S00ColdOpen';
import {S01Title} from './scenes/S01Title';
import {S01BSkit3D} from './scenes/S01BSkit3D';
import {S02LatarMasalah} from './scenes/S02LatarMasalah';
import {S03Tujuan} from './scenes/S03Tujuan';
import {S04Dataset} from './scenes/S04Dataset';
import {S05DataUnderstanding} from './scenes/S05DataUnderstanding';
import {S06AFlow3D} from './scenes/S06AFlow3D';
import {S08OriginalVideos} from './scenes/S08OriginalVideos';
import {S06Arsitektur} from './scenes/S06Arsitektur';
import {S07Benchmark} from './scenes/S07Benchmark';
import {S08DemoSistem} from './scenes/S08DemoSistem';
import {S09Penutup} from './scenes/S09Penutup';
import {S10Tim} from './scenes/S10Tim';

const SCENE_COMPONENTS: Record<string, ReactNode> = {
  S00: <S00ColdOpen />,
  S01: <S01Title />,
  S01B: <S01BSkit3D />,
  S02: <S02LatarMasalah />,
  S03: <S03Tujuan />,
  S04: <S04Dataset />,
  S05: <S05DataUnderstanding />,
  S06: <S06Arsitektur />,
  S06A: <S06AFlow3D />,
  S08A: <S08OriginalVideos />,
  S07: <S07Benchmark />,
  S08: <S08DemoSistem />,
  S09: <S09Penutup />,
  S10: <S10Tim />,
};

const SCENE_NAMES: Record<string, string> = {
  S00: 'S00 · Cold Open',
  S01: 'S01 · Judul',
  S01B: 'S01B · Skit Pak Mulab',
  S02: 'S02 · Latar Masalah',
  S03: 'S03 · Tujuan',
  S04: 'S04 · Dataset',
  S05: 'S05 · Data Understanding',
  S06: 'S06 · Arsitektur YOLO',
  S06A: 'S06A · Alur klasifikasi 3D',
  S08A: 'S08A · Rekaman demo asli',
  S07: 'S07 · Hasil Benchmark',
  S08: 'S08 · Demo Sistem',
  S09: 'S09 · Penutup',
  S10: 'S10 · Tim Pengembang',
};

// Audio tambahan hanya diputar dari rekaman yang terdaftar.
export const Video: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT}}>
      <RecordedSpeech />
      {SCENE_SEQUENCE.map((scene) => (
        <Sequence
          key={scene.id}
          name={SCENE_NAMES[scene.id] ?? scene.id}
          from={scene.from}
          durationInFrames={scene.durationInFrames}
        >
          {SCENE_COMPONENTS[scene.id]}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
