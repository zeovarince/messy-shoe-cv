import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VO_SCENES} from '../data/voTimings';
import {COLORS, CONDITIONS, FONT, MONO, clamp01, datasetImg, easeOut} from '../theme';
import {Caption, GridBg, Pill, TopChrome, glass} from '../components/ui';

const S = VO_SCENES.S05;
const l1 = S.lineById.s05_l1;
const l2 = S.lineById.s05_l2;
const l4 = S.lineById.s05_l4;
const l5 = S.lineById.s05_l5;
const l6 = S.lineById.s05_l6;
const l7 = S.lineById.s05_l7;
const l8 = S.lineById.s05_l8;

const PHOTO_INDEX = 12;

type Stage = {
  key: 'orig' | 'lowres' | 'esp32' | 'night' | 'esp32_night';
  label: string;
  n: string;
  color: string;
  val: string;
  params: string[];
  detail: string;
  at: number;
};

const STAGES: Stage[] = [
  {
    key: 'orig',
    label: 'KAMERA HP',
    n: '01',
    color: COLORS.teal,
    val: 'val_orig',
    params: ['tanpa augmentasi', 'tajam & terang'],
    detail: 'Foto asli dari kamera HP — pembanding kondisi ideal.',
    at: l2.startFrame - 4,
  },
  {
    key: 'lowres',
    label: 'LOW-RES',
    n: '02',
    color: COLORS.blue,
    val: 'val_lowres',
    params: ['140–260 px', 'JPEG 22–42'],
    detail: 'Resolusi rendah dengan kompresi JPEG berat.',
    at: l4.startFrame - 4,
  },
  {
    key: 'esp32',
    label: 'ESP32-CAM',
    n: '03',
    color: COLORS.amber,
    val: 'val_esp32',
    params: ['blur 1.8–4.0', 'saturasi 0.20–0.55'],
    detail: 'Blur dan warna pucat, seperti kamera ESP32-CAM.',
    at: l5.startFrame - 4,
  },
  {
    key: 'night',
    label: 'MALAM',
    n: '04',
    color: '#B48CFF',
    val: 'val_night',
    params: ['gamma 1.85–2.85', 'brightness 0.28–0.56', 'noise sensor'],
    detail: 'Gamma diturunkan, kontras & saturasi dikurangi, plus noise sensor.',
    at: l6.startFrame - 4,
  },
  {
    key: 'esp32_night',
    label: 'ESP32 + MALAM',
    n: '05',
    color: COLORS.coral,
    val: 'val_esp32_night',
    params: ['low-res', 'gelap', 'noise tinggi'],
    detail: 'Versi paling ekstrem: ESP32-CAM sekaligus malam.',
    at: l7.startFrame - 4,
  },
];

const OVERVIEW_START = l8.startFrame - 6;
const OVERVIEW_COLORS: Record<string, string> = {
  orig: COLORS.teal,
  lowres: COLORS.blue,
  esp32: COLORS.amber,
  night: '#B48CFF',
  esp32_night: COLORS.coral,
};
const OVERVIEW_SUB: Record<string, string> = {
  orig: 'kamera HP',
  lowres: 'resolusi rendah',
  esp32: 'ESP32-CAM',
  night: 'gelap',
  esp32_night: 'ESP32 + malam',
};
const needsLift = (key: string): boolean => key === 'night' || key === 'esp32_night';

const StageIndex = (frame: number): number => {
  let idx = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (frame >= STAGES[i].at) idx = i;
  }
  return idx;
};

export const S05DataUnderstanding: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const idx = StageIndex(frame);
  const stage = STAGES[idx];
  const local = frame - stage.at;
  const overviewP = clamp01((frame - OVERVIEW_START) / 12);
  const introP = 1 - clamp01((frame - (l2.startFrame - 14)) / 12);
  const endFade = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scanX = ((local * 16) % 1000) / 1000;
  const photoScale = 1 + (1 - easeOut(clamp01(local / 16))) * 0.06;

  const stageS = spring({frame: local + 4, fps, config: {damping: 18, mass: 0.7, stiffness: 120}});

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <GridBg tone="dark" glowX="58%" glowY="34%">
        {/* ---------- Layout foto tunggal + stepper ---------- */}
        {overviewP < 1 && (
          <div style={{opacity: 1 - overviewP}}>
            {/* Stepper vertikal */}
            <div style={{position: 'absolute', left: 54, top: 214, width: 272}}>
              <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: 2.6, color: COLORS.muted, fontWeight: 700}}>
                5 DUNIA KAMERA
              </div>
              <div style={{fontSize: 27, fontWeight: 900, color: COLORS.text, marginTop: 6, lineHeight: 1.15}}>
                Satu foto,
                <br />
                lima kondisi
              </div>
              <div style={{marginTop: 24, display: 'flex', flexDirection: 'column', gap: 8}}>
                {STAGES.map((s, i) => {
                  const active = i === idx;
                  const passed = i < idx;
                  return (
                    <div key={s.key} style={{display: 'flex', alignItems: 'center', gap: 10}}>
                      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 30}}>
                        <div
                          style={{
                            width: active ? 26 : 20,
                            height: active ? 26 : 20,
                            borderRadius: '50%',
                            background: active ? s.color : passed ? `${s.color}55` : 'rgba(148,180,214,0.16)',
                            border: `2px solid ${active ? s.color : passed ? s.color : 'rgba(148,180,214,0.35)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: MONO,
                            fontSize: 11,
                            fontWeight: 800,
                            color: active ? '#06131F' : passed ? COLORS.text : COLORS.dim,
                            boxShadow: active ? `0 0 18px ${s.color}66` : undefined,
                          }}
                        >
                          {i + 1}
                        </div>
                        {i < STAGES.length - 1 && (
                          <div style={{width: 2, height: 34, background: passed ? `${STAGES[i + 1].color}77` : 'rgba(148,180,214,0.16)'}} />
                        )}
                      </div>
                      <div
                        style={{
                          padding: '8px 12px',
                          borderRadius: 12,
                          background: active ? `${s.color}18` : 'transparent',
                          border: `1px solid ${active ? `${s.color}66` : 'transparent'}`,
                          opacity: active ? 1 : passed ? 0.72 : 0.45,
                        }}
                      >
                        <div style={{fontFamily: MONO, fontSize: 12, color: active ? s.color : COLORS.dim, fontWeight: 700}}>{s.n}</div>
                        <div style={{fontSize: 20, fontWeight: 800, color: active ? s.color : COLORS.text, letterSpacing: 0.4}}>{s.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Kartu foto utama */}
            <div
              style={{
                position: 'absolute',
                left: 352,
                top: 214,
                width: 980,
                height: 560,
                borderRadius: 24,
                padding: 14,
                boxSizing: 'border-box',
                ...glass,
                border: `2px solid ${stage.color}88`,
                boxShadow: `0 28px 70px rgba(0,0,0,0.45), 0 0 0 4px ${stage.color}14`,
                overflow: 'hidden',
              }}
            >
              <div style={{position: 'relative', width: '100%', height: 392, borderRadius: 14, overflow: 'hidden', background: '#050A12'}}>
                <Img
                  key={stage.key}
                  src={staticFile(datasetImg(stage.key, PHOTO_INDEX))}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${photoScale})`,
                    filter: needsLift(stage.key) ? 'brightness(1.5) contrast(1.06)' : undefined,
                  }}
                />
                {/* Scan line */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `${scanX * 100}%`,
                    width: 3,
                    background: `linear-gradient(180deg, transparent, ${stage.color}, transparent)`,
                    boxShadow: `0 0 18px ${stage.color}`,
                    opacity: 0.85,
                  }}
                />
                <div style={{position: 'absolute', left: 16, top: 14, display: 'flex', gap: 8, alignItems: 'center'}}>
                  <div style={{padding: '6px 13px', borderRadius: 8, background: 'rgba(6,12,22,0.82)', border: `1px solid ${stage.color}77`, fontFamily: MONO, fontSize: 17, fontWeight: 800, color: stage.color}}>
                    {stage.val}
                  </div>
                  <div style={{padding: '6px 11px', borderRadius: 8, background: 'rgba(6,12,22,0.82)', fontFamily: MONO, fontSize: 15, color: COLORS.muted}}>
                    img_{String(PHOTO_INDEX).padStart(2, '0')}.jpg
                  </div>
                </div>
                <div style={{position: 'absolute', right: 16, top: 14, padding: '6px 12px', borderRadius: 8, background: 'rgba(6,12,22,0.82)', fontFamily: MONO, fontSize: 14, letterSpacing: 1.5, color: COLORS.text}}>
                  {stage.n} / 05
                </div>
                <div style={{position: 'absolute', left: 16, right: 16, bottom: 12, height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.14)', overflow: 'hidden'}}>
                  <div style={{width: `${((idx + 1) / 5) * 100}%`, height: '100%', background: stage.color, borderRadius: 99}} />
                </div>
              </div>

              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 8px 0'}}>
                <div>
                  <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: 3, color: stage.color, fontWeight: 700}}>
                    KONDISI {stage.n}
                  </div>
                  <div style={{fontSize: 46, fontWeight: 900, letterSpacing: 0.5, color: COLORS.text, lineHeight: 1.08, marginTop: 2}}>
                    {stage.label}
                  </div>
                </div>
                <div style={{display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 520}}>
                  {stage.params.map((param) => (
                    <Pill key={param} color={stage.color} size="sm">
                      {param}
                    </Pill>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel parameter kanan */}
            <div style={{position: 'absolute', left: 1362, top: 214, width: 504}}>
              <div
                style={{
                  ...glass,
                  padding: '26px 28px 28px',
                  opacity: Math.min(1, stageS * 1.4),
                  transform: `translateY(${(1 - stageS) * 16}px)`,
                }}
              >
                <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: 2.8, color: COLORS.muted, fontWeight: 700}}>
                  PARAMETER SIMULASI
                </div>
                <div style={{fontSize: 34, fontWeight: 900, color: stage.color, marginTop: 6, lineHeight: 1.12}}>
                  {stage.label}
                </div>
                <div style={{height: 1, background: 'rgba(148,180,214,0.2)', margin: '18px 0'}} />
                <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
                  {stage.params.map((param, i) => {
                    const p = clamp01((local + 4 - i * 4) / 10);
                    return (
                      <div
                        key={param}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '11px 14px',
                          borderRadius: 12,
                          background: `${stage.color}12`,
                          border: `1px solid ${stage.color}44`,
                          fontFamily: MONO,
                          fontSize: 20,
                          fontWeight: 700,
                          color: COLORS.text,
                          opacity: p,
                          transform: `translateX(${(1 - p) * 14}px)`,
                        }}
                      >
                        <span style={{width: 9, height: 9, borderRadius: 2, background: stage.color}} />
                        {param}
                      </div>
                    );
                  })}
                </div>
                <div style={{marginTop: 18, fontSize: 21, lineHeight: 1.45, color: COLORS.muted, fontWeight: 500}}>
                  {stage.detail}
                </div>
              </div>
              <div
                style={{
                  marginTop: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 18px',
                  borderRadius: 16,
                  background: 'rgba(37,194,174,0.08)',
                  border: `1px solid ${COLORS.teal}44`,
                  fontSize: 19,
                  fontWeight: 600,
                  color: COLORS.text,
                  opacity: clamp01((frame - l2.startFrame) / 12),
                }}
              >
                <span style={{fontSize: 24}}>◎</span>
                <span>
                  Tujuan: model tetap mengenali <b style={{color: COLORS.teal}}>rak berantakan</b> di kamera apa pun.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ---------- Overview 5 kondisi uji ---------- */}
        {overviewP > 0 && (
          <div style={{opacity: overviewP}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 202, textAlign: 'center'}}>
              <div style={{fontFamily: MONO, fontSize: 16, letterSpacing: 4, color: COLORS.teal, fontWeight: 700}}>
                LIMA KONDISI UJI · DATASET HOLDOUT
              </div>
              <div style={{fontSize: 46, fontWeight: 900, color: COLORS.text, marginTop: 6}}>
                Semua dari foto yang sama — diuji terpisah per kondisi
              </div>
            </div>

            {CONDITIONS.map((cond, i) => {
              const color = OVERVIEW_COLORS[cond];
              const sp = spring({frame: frame - (OVERVIEW_START + 4 + i * 5), fps, config: {damping: 15, mass: 0.7, stiffness: 115}});
              return (
                <div
                  key={cond}
                  style={{
                    position: 'absolute',
                    left: 58 + i * 365,
                    top: 344,
                    width: 346,
                    height: 400,
                    ...glass,
                    padding: 14,
                    boxSizing: 'border-box',
                    border: `2px solid ${color}77`,
                    opacity: sp,
                    transform: `translateY(${(1 - sp) * 40}px)`,
                  }}
                >
                  <div style={{height: 180, borderRadius: 12, overflow: 'hidden', background: '#050A12'}}>
                    <Img
                      src={staticFile(datasetImg(cond, PHOTO_INDEX))}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: needsLift(cond) ? 'brightness(1.55) contrast(1.05)' : undefined,
                      }}
                    />
                  </div>
                  <div style={{marginTop: 14, fontFamily: MONO, fontSize: 22, fontWeight: 800, color}}>
                    {`val_${cond}`}
                  </div>
                  <div style={{fontSize: 18, color: COLORS.muted, marginTop: 2}}>{OVERVIEW_SUB[cond]}</div>
                  <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 12}}>
                    <span style={{fontFamily: MONO, fontSize: 52, fontWeight: 900, color: COLORS.text, lineHeight: 1}}>×36</span>
                    <span style={{fontSize: 18, fontWeight: 700, color: COLORS.muted}}>citra uji</span>
                  </div>
                  <div style={{position: 'absolute', left: 14, right: 14, bottom: 14, height: 4, borderRadius: 99, background: color}} />
                </div>
              );
            })}
          </div>
        )}

        {/* ---------- Intro judul ---------- */}
        {introP > 0 && frame < l2.startFrame && (
          <AbsoluteFill
            style={{
              background: 'rgba(6,11,20,0.78)',
              opacity: introP,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 30,
            }}
          >
            <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 6, color: COLORS.teal, fontWeight: 700, opacity: clamp01((frame - l1.startFrame) / 10)}}>
              BAGIAN PALING PENTING
            </div>
            <div style={{fontSize: 130, fontWeight: 900, letterSpacing: 4, color: COLORS.text, lineHeight: 1.05, marginTop: 12, opacity: clamp01((frame - l1.startFrame - 4) / 10), transform: `translateY(${(1 - easeOut(clamp01((frame - l1.startFrame - 4) / 14))) * 26}px)`}}>
              DATA UNDERSTANDING
            </div>
            <div style={{fontSize: 34, fontWeight: 600, color: COLORS.muted, marginTop: 10, opacity: clamp01((frame - l1.startFrame - 12) / 12)}}>
              Satu foto, lima kondisi dunia nyata.
            </div>
          </AbsoluteFill>
        )}
      </GridBg>

      <TopChrome section="DATA UNDERSTANDING" index="05" accent={COLORS.teal} frame={frame} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <Caption sceneId="S05" frame={frame} />

      {STAGES.slice(1).map((s, i) => (
        <Sequence key={s.key} from={s.at} durationInFrames={20}>
          
        </Sequence>
      ))}
      <Sequence from={OVERVIEW_START} durationInFrames={20}>
        
      </Sequence>
    </AbsoluteFill>
  );
};
