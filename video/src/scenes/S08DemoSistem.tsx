import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, GridBg, TopChrome} from '../components/ui';
import {COLORS, FONT} from '../theme';
import {B2, B3, B4, B5, D1, D2, D3, D4, S08} from './s08/shared';
import {StageDualDemo, StageUploadResult} from './s08/StagesIntro';
import {StageJagaLab} from './s08/StageJagaLab';
import {StageAlarm} from './s08/StageAlarm';
import {StageEspNight} from './s08/StageEsp';
import {NIGHT_DEMO_FRAMES, StageNightDataset} from './s08/StageNightDataset';

/* ---------------- SFX ---------------- */

type Sfx = {at: number; file: string; vol: number; dur: number};

const SFX: Sfx[] = [
  // Tahap 1 — dua demo
  {at: 2, file: 'whoosh.wav', vol: 0.18, dur: 22},
  // Transisi ke tahap 2 (upload result)
  {at: B2 - 5, file: 'whoosh.wav', vol: 0.26, dur: 24},
  {at: B2 + 20, file: 'ding.wav', vol: 0.26, dur: 40},
  // Tahap 3 — Jaga Lab
  {at: B3 - 5, file: 'whoosh.wav', vol: 0.26, dur: 24},
  {at: B3 + 30, file: 'pop.wav', vol: 0.2, dur: 10},
  {at: B3 + 16, file: 'ui_tick.wav', vol: 0.26, dur: 8},
  {at: B3 + 118, file: 'ui_tick.wav', vol: 0.26, dur: 8},
  {at: B3 + 170, file: 'ui_tick.wav', vol: 0.3, dur: 8},
  {at: B3 + 190, file: 'ding.wav', vol: 0.24, dur: 40},
  // Tahap 4 — alarm, notifikasi, LED, statistik
  {at: B4 - 5, file: 'whoosh.wav', vol: 0.26, dur: 24},
  {at: B4 + 30, file: 'alarm.mp3', vol: 0.18, dur: 102},
  {at: B4 + 56, file: 'pop.wav', vol: 0.24, dur: 10},
  {at: B4 + 78, file: 'ui_tick.wav', vol: 0.3, dur: 8},
  {at: B4 + 110, file: 'ding.wav', vol: 0.22, dur: 40},
  {at: B4 + 150, file: 'ui_tick.wav', vol: 0.3, dur: 8},
  {at: B4 + 158, file: 'success.wav', vol: 0.24, dur: 40},
  // Tahap 5 — ESP32 + malam
  {at: B5 - 5, file: 'whoosh.wav', vol: 0.26, dur: 24},
  {at: B5 + 24, file: 'ding.wav', vol: 0.2, dur: 40},
];

/* ---------------- Scene ---------------- */

export const S08DemoSistem: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const nightFrom = durationInFrames - NIGHT_DEMO_FRAMES;
  const d5 = nightFrom - B5;
  const endFade = interpolate(frame, [durationInFrames - 5, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <GridBg tone="dark" glowX="62%" glowY="28%">
        {/* Latar gelap konsisten; tiap tahap punya panel & header sendiri */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(900px 520px at 50% 88%, rgba(37,194,174,0.06), transparent 70%)',
          }}
        />
      </GridBg>

      {/*
        5 tahap demo (cross-fade 9 frame). Semua Sequence berada di dalam scene
        sehingga trim OffthreadVideo relatif terhadap awal scene, lalu bergeser
        oleh offset Sequence.
      */}
      <Sequence from={0} durationInFrames={D1} name="S08 · Tahap 1 dual demo">
        <StageDualDemo duration={D1} />
      </Sequence>

      <Sequence from={B2} durationInFrames={D2} name="S08 · Tahap 2 hasil upload">
        <StageUploadResult duration={D2} />
      </Sequence>

      <Sequence from={B3} durationInFrames={D3} name="S08 · Tahap 3 Jaga Lab">
        <StageJagaLab duration={D3} />
      </Sequence>

      <Sequence from={B4} durationInFrames={D4} name="S08 · Tahap 4 alarm">
        <StageAlarm duration={D4} />
      </Sequence>

      <Sequence from={B5} durationInFrames={d5} name="S08 · Tahap 5 ESP32 malam">
        <StageEspNight duration={d5} />
      </Sequence>
      <Sequence from={nightFrom} durationInFrames={NIGHT_DEMO_FRAMES} name="S08 · Demo kamera">
        <StageNightDataset />
      </Sequence>

      {frame < nightFrom && <TopChrome section="DEMO SISTEM" index="08" accent={COLORS.teal} frame={frame} />}
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <Caption sceneId="S08" frame={frame} />

      {SFX.map((item, i) => (
        <Sequence key={`s08-sfx-${i}`} from={item.at} durationInFrames={item.dur}>
          
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
