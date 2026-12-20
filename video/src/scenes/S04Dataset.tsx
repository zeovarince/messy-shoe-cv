import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VO_SCENES} from '../data/voTimings';
import datasetManifest from '../data/datasetManifest.json';
import {COLORS, CONDITIONS, FONT, MONO, clamp01, datasetImg, easeOut} from '../theme';
import {Caption, GridBg, Pill, TopChrome, glass} from '../components/ui';

const S = VO_SCENES.S04;
const l1 = S.lineById.s04_l1;
const l2 = S.lineById.s04_l2;
const l3 = S.lineById.s04_l3;
const l4 = S.lineById.s04_l4;
const l5 = S.lineById.s04_l5;
const l6 = S.lineById.s04_l6;

const formatId = (n: number): string => String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const clampInterp = (frame: number, input: [number, number], output: [number, number]): number =>
  interpolate(frame, input, output, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const windowOpacity = (frame: number, from: number, to: number, fade = 6): number => {
  if (frame < from || frame > to + fade) return 0;
  return Math.min(clamp01((frame - from) / fade), clamp01((to + fade - frame) / fade));
};

const LABELS = (datasetManifest.images as Array<{index: number; label: string}>).map((img) => img.label);

/* ---------------- Panel A: 194 foto asli + 97:97 ---------------- */
const PanelA: React.FC<{frame: number}> = ({frame}) => {
  const cols = 9;
  const rows = 6;
  const total = cols * rows;
  const revealStart = l1.startFrame + 4;
  const revealEnd = l2.endFrame - 4;
  const counterStart = l2.startFrame + 2;
  const counterEnd = l2.endFrame - 6;
  const counterP = clampInterp(frame, [counterStart, counterEnd], [0, 1]);
  const counter = Math.round(counterP * 194);
  const splitP = clampInterp(frame, [l2.startFrame + 28, l2.endFrame], [0, 1]);

  return (
    <>
      {/* Mosaik */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 208,
          width: 900,
          height: 620,
          ...glass,
          padding: 12,
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 4, width: '100%', height: '100%'}}>
          {Array.from({length: total}).map((_, i) => {
            const at = revealStart + (i / total) * (revealEnd - revealStart);
            const p = clamp01((frame - at) / 8);
            const idx = i % 36;
            const label = LABELS[idx] ?? 'lain';
            const color = label === 'berantakan' ? COLORS.coral : label === 'rapi' ? COLORS.teal : COLORS.muted;
            return (
              <div
                key={i}
                style={{
                  position: 'relative',
                  borderRadius: 7,
                  overflow: 'hidden',
                  background: '#0B1728',
                  opacity: 0.08 + p * 0.92,
                  transform: `scale(${0.86 + 0.14 * p})`,
                  border: `1.5px solid ${p > 0.7 ? color : 'rgba(148,180,214,0.12)'}`,
                  boxShadow: p > 0.7 && label === 'berantakan' ? `0 0 10px ${COLORS.coral}44` : undefined,
                }}
              >
                <Img
                  src={staticFile(datasetImg('orig', idx))}
                  style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 + 0.65 * p}}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Kartu counter */}
      <div
        style={{
          position: 'absolute',
          left: 1000,
          top: 208,
          width: 860,
          height: 620,
          ...glass,
          padding: '34px 42px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: COLORS.blue, fontWeight: 700}}>
            FOTO RAK SEPATU ASLI
          </div>
          <Pill color={COLORS.blue} size="sm">
            DATASET AWAL
          </Pill>
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 18, marginTop: 16}}>
          <div style={{fontSize: 250, lineHeight: 0.92, fontWeight: 900, color: COLORS.text, letterSpacing: -4, fontFamily: MONO}}>
            {counter}
          </div>
          <div style={{paddingBottom: 28}}>
            <div style={{fontSize: 34, fontWeight: 800, color: COLORS.text}}>foto</div>
            <div style={{fontSize: 20, color: COLORS.muted, marginTop: 4}}>dikumpulkan dari rak asli</div>
          </div>
        </div>

        <div style={{marginTop: 34}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10}}>
            <div style={{fontSize: 22, fontWeight: 800, color: COLORS.coral}}>
              {Math.round(splitP * 97)} Berantakan
            </div>
            <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: 1.5, color: COLORS.dim}}>SEIMBANG 50 : 50</div>
            <div style={{fontSize: 22, fontWeight: 800, color: COLORS.teal}}>{Math.round(splitP * 97)} Rapi</div>
          </div>
          <div
            style={{
              display: 'flex',
              height: 34,
              borderRadius: 14,
              overflow: 'hidden',
              background: 'rgba(148,180,214,0.1)',
              border: '1px solid rgba(148,180,214,0.2)',
            }}
          >
            <div
              style={{
                width: `${splitP * 50}%`,
                background: `linear-gradient(90deg, ${COLORS.coralDark}, ${COLORS.coral})`,
                display: 'flex',
                alignItems: 'center',
                paddingLeft: splitP > 0.35 ? 16 : 0,
                boxSizing: 'border-box',
                fontSize: 16,
                fontWeight: 800,
                color: '#2A0907',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{opacity: clamp01((splitP - 0.38) / 0.2)}}>BERANTAKAN 97</span>
            </div>
            <div
              style={{
                width: `${splitP * 50}%`,
                background: `linear-gradient(90deg, ${COLORS.teal}, ${COLORS.tealDark})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: splitP > 0.35 ? 16 : 0,
                boxSizing: 'border-box',
                fontSize: 16,
                fontWeight: 800,
                color: '#05201D',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span style={{opacity: clamp01((splitP - 0.38) / 0.2)}}>RAPI 97</span>
            </div>
          </div>
        </div>

        <div style={{display: 'flex', gap: 14, marginTop: 28}}>
          <div style={{flex: 1, padding: '14px 16px', borderRadius: 14, background: 'rgba(255,107,94,0.08)', border: `1px solid ${COLORS.coral}44`}}>
            <div style={{fontSize: 34, fontWeight: 900, color: COLORS.coral, fontFamily: MONO}}>97</div>
            <div style={{fontSize: 17, color: COLORS.muted, marginTop: 2}}>rak berantakan</div>
          </div>
          <div style={{flex: 1, padding: '14px 16px', borderRadius: 14, background: 'rgba(37,194,174,0.08)', border: `1px solid ${COLORS.teal}44`}}>
            <div style={{fontSize: 34, fontWeight: 900, color: COLORS.teal, fontFamily: MONO}}>97</div>
            <div style={{fontSize: 17, color: COLORS.muted, marginTop: 2}}>rak rapi</div>
          </div>
          <div style={{flex: 1.3, padding: '14px 16px', borderRadius: 14, background: 'rgba(148,180,214,0.06)', border: '1px solid rgba(148,180,214,0.18)'}}>
            <div style={{fontSize: 17, fontWeight: 800, color: COLORS.text}}>Kelas seimbang</div>
            <div style={{fontSize: 15, color: COLORS.muted, marginTop: 4, lineHeight: 1.35}}>Mencegah model condong ke satu kelas</div>
          </div>
        </div>
      </div>
    </>
  );
};

/* ---------------- Panel B: anti-leakage split per group_id ---------------- */
const PanelB: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const start = l3.startFrame - 4;
  const trainSlots = [0, 1, 2, 3, 4].map((i) => 100 + i * 166);
  const groups = 6;
  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 208, right: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div>
          <div style={{fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: COLORS.amber, fontWeight: 700}}>
            PEMBAGIAN DATA · ANTI-LEAKAGE
          </div>
          <div style={{fontSize: 44, fontWeight: 900, color: COLORS.text, marginTop: 4}}>Split per <span style={{fontFamily: MONO, color: COLORS.amber}}>group_id</span></div>
        </div>
        <Pill color={COLORS.amber} size="md">
          1 rak = 1 grup · tidak dibelah
        </Pill>
      </div>

      {/* Box latih & uji */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 326,
          width: 884,
          height: 450,
          borderRadius: 22,
          border: `2px solid ${COLORS.teal}66`,
          background: 'rgba(37,194,174,0.06)',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '16px 24px 0'}}>
          <div style={{fontSize: 26, fontWeight: 800, color: COLORS.teal}}>DATA LATIH</div>
          <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 800, color: COLORS.text}}>158 foto</div>
        </div>
        <div style={{position: 'absolute', left: 24, bottom: 16, fontSize: 16, color: COLORS.muted}}>± 5 dari 6 grup rak → latih</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1090,
          top: 326,
          width: 760,
          height: 450,
          borderRadius: 22,
          border: `2px solid ${COLORS.coral}66`,
          background: 'rgba(255,107,94,0.06)',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '16px 24px 0'}}>
          <div style={{fontSize: 26, fontWeight: 800, color: COLORS.coral}}>DATA UJI</div>
          <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 800, color: COLORS.text}}>36 foto</div>
        </div>
        <div style={{position: 'absolute', left: 24, bottom: 16, fontSize: 16, color: COLORS.muted}}>1 grup rak → uji (tidak muncul di latih)</div>
      </div>

      {/* Divider group_id */}
      <div
        style={{
          position: 'absolute',
          left: 974,
          top: 348,
          width: 2,
          height: 410,
          backgroundImage: 'linear-gradient(180deg, rgba(245,185,66,0.7) 50%, transparent 50%)',
          backgroundSize: '2px 14px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 920,
          top: 494,
          width: 110,
          height: 110,
          borderRadius: '50%',
          background: '#132033',
          border: `2px solid ${COLORS.amber}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 0 34px ${COLORS.amber}33`,
        }}
      >
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke={COLORS.amber} strokeWidth="3.4" strokeLinecap="round">
          <rect x="10" y="21" width="28" height="20" rx="5" />
          <path d="M16 21v-6a8 8 0 0116 0v6" />
          <circle cx="24" cy="31" r="3" fill={COLORS.amber} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 900, top: 612, width: 150, textAlign: 'center', fontFamily: MONO, fontSize: 15, color: COLORS.amber, fontWeight: 700}}>
        group_id
      </div>

      {/* Kartu grup yang terbang ke sisi masing-masing */}
      {Array.from({length: groups}).map((_, g) => {
        const isTest = g === groups - 1;
        const delay = start + 8 + g * 6;
        const sp = spring({frame: frame - delay, fps, config: {damping: 18, mass: 0.8, stiffness: 95}});
        const fromX = 950;
        const fromY = 560;
        const targetX = isTest ? 1388 : trainSlots[g];
        const targetY = 452;
        const x = fromX + (targetX - fromX) * easeOut(sp);
        const y = fromY + (targetY - fromY) * easeOut(sp);
        const color = isTest ? COLORS.coral : COLORS.teal;
        const thumbs = [g * 6, g * 6 + 1, g * 6 + 3, g * 6 + 5].map((n) => Math.min(35, n));
        return (
          <div
            key={g}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 156,
              height: 214,
              borderRadius: 14,
              padding: 10,
              boxSizing: 'border-box',
              background: 'rgba(10, 20, 34, 0.96)',
              border: `2px solid ${color}`,
              boxShadow: `0 16px 36px rgba(0,0,0,0.45)`,
              opacity: clamp01(sp * 2),
              zIndex: 5 + g,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div style={{fontFamily: MONO, fontSize: 14, fontWeight: 800, color: COLORS.text}}>Grup {g + 1}</div>
              <div style={{width: 9, height: 9, borderRadius: '50%', background: color}} />
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 8}}>
              {thumbs.map((idx, i) => (
                <div key={i} style={{height: 64, borderRadius: 6, overflow: 'hidden', background: '#0B1728'}}>
                  <Img src={staticFile(datasetImg('orig', idx))} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                </div>
              ))}
            </div>
            <div style={{marginTop: 8, fontSize: 13, fontWeight: 700, color: color, textAlign: 'center'}}>
              {isTest ? '→ UJI' : '→ LATIH'}
            </div>
          </div>
        );
      })}

      <div style={{position: 'absolute', left: 0, right: 0, top: 796, textAlign: 'center', fontSize: 22, color: COLORS.muted, fontWeight: 600}}>
        Semua foto dari rak yang sama selalu masuk sisi yang sama — skor uji tidak bocor.
      </div>
    </>
  );
};

/* ---------------- Panel C: 158 × 6 = 948 ---------------- */
const SCENARIO_CONDITIONS = ['orig', 'lowres', 'esp32', 'esp32', 'night', 'esp32_night'] as const;

const PanelC: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const start = l4.startFrame - 4;
  const counterP = clampInterp(frame, [l4.startFrame + 28, l4.endFrame - 2], [0, 1]);
  const count = Math.round(158 + counterP * (948 - 158));
  const eqP = clamp01((frame - l4.startFrame - 10) / 14);

  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 208, right: 60}}>
        <div style={{fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: COLORS.teal, fontWeight: 700}}>
          AUGMENTASI · SIMULASI MULTI-SKENARIO
        </div>
        <div style={{fontSize: 44, fontWeight: 900, color: COLORS.text, marginTop: 4}}>
          158 foto latih <span style={{color: COLORS.amber}}>×</span> 6 skenario
        </div>
      </div>

      {/* Base photo card */}
      <div style={{position: 'absolute', left: 70, top: 320, width: 360, height: 380, ...glass, padding: 16, boxSizing: 'border-box'}}>
        <div style={{height: 200, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(148,180,214,0.2)'}}>
          <Img src={staticFile(datasetImg('orig', 3))} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        <div style={{fontFamily: MONO, fontSize: 38, fontWeight: 800, color: COLORS.text, marginTop: 16}}>158</div>
        <div style={{fontSize: 20, color: COLORS.muted, fontWeight: 600}}>foto latih asli</div>
        <div style={{marginTop: 10, fontSize: 15, color: COLORS.dim}}>satu foto, banyak kondisi</div>
      </div>

      {/* × 6 badge */}
      <div
        style={{
          position: 'absolute',
          left: 446,
          top: 462,
          width: 96,
          height: 96,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${COLORS.amber}, #E08A2C)`,
          color: '#2A1703',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 42,
          fontWeight: 900,
          boxShadow: `0 0 36px ${COLORS.amber}55`,
          transform: `scale(${clamp01((frame - l4.startFrame - 8) / 10)})`,
          zIndex: 4,
        }}
      >
        ×6
      </div>

      {/* 6 kartu skenario */}
      <div style={{position: 'absolute', left: 562, top: 318, width: 770, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14}}>
        {SCENARIO_CONDITIONS.map((cond, i) => {
          const sp = spring({frame: frame - (start + 6 + i * 4), fps, config: {damping: 16, mass: 0.6, stiffness: 120}});
          return (
            <div
              key={i}
              style={{
                ...glass,
                padding: 10,
                opacity: sp,
                transform: `translateY(${(1 - sp) * 24}px)`,
              }}
            >
              <div style={{height: 104, borderRadius: 8, overflow: 'hidden'}}>
                <Img
                  src={staticFile(datasetImg(cond, 3))}
                  style={{width: '100%', height: '100%', objectFit: 'cover', filter: cond === 'night' || cond === 'esp32_night' ? 'brightness(1.5)' : undefined}}
                />
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 7}}>
                <span style={{fontSize: 16, fontWeight: 700, color: COLORS.text}}>Skenario {i + 1}</span>
                <span style={{width: 8, height: 8, borderRadius: '50%', background: COLORS.teal}} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Result card */}
      <div
        style={{
          position: 'absolute',
          left: 1370,
          top: 318,
          width: 480,
          height: 392,
          ...glass,
          padding: '26px 30px',
          boxSizing: 'border-box',
          border: `2px solid ${COLORS.teal}`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.45), 0 0 0 4px ${COLORS.teal}18`,
          opacity: eqP,
          transform: `scale(${0.92 + 0.08 * eqP})`,
          transformOrigin: '50% 50%',
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: 2.6, color: COLORS.teal, fontWeight: 700}}>TOTAL CITRA LATIH</div>
        <div style={{fontSize: 132, lineHeight: 1.02, fontWeight: 900, color: COLORS.text, fontFamily: MONO, letterSpacing: -2, marginTop: 12}}>
          {count}
        </div>
        <div style={{fontSize: 26, fontWeight: 700, color: COLORS.text}}>citra latih</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 18, fontFamily: MONO, fontSize: 17, color: COLORS.muted}}>
          <span style={{color: COLORS.text, fontWeight: 700}}>158</span> × <span style={{color: COLORS.amber, fontWeight: 700}}>6 skenario</span> ={' '}
          <span style={{color: COLORS.teal, fontWeight: 800}}>948</span>
        </div>
      </div>
    </>
  );
};

/* ---------------- Panel D: 5 kondisi uji × 36 = 180 ---------------- */
const COND_STYLE: Record<string, {color: string; label: string; sub: string}> = {
  orig: {color: COLORS.teal, label: 'val_orig', sub: 'kamera HP · tajam'},
  lowres: {color: COLORS.blue, label: 'val_lowres', sub: 'resolusi rendah'},
  esp32: {color: COLORS.amber, label: 'val_esp32', sub: 'ESP32-CAM · blur'},
  night: {color: '#B48CFF', label: 'val_night', sub: 'kondisi gelap'},
  esp32_night: {color: COLORS.coral, label: 'val_esp32_night', sub: 'ESP32 + malam'},
};

const PanelD: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const start = l5.startFrame - 4;
  return (
    <>
      <div style={{position: 'absolute', left: 60, top: 208, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div>
          <div style={{fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: COLORS.coral, fontWeight: 700}}>
            DATA UJI · LIMA KONDISI DUNIA NYATA
          </div>
          <div style={{fontSize: 44, fontWeight: 900, color: COLORS.text, marginTop: 4}}>5 kondisi uji × 36 foto</div>
        </div>
        <Pill color={COLORS.coral} size="md">
          HOLDOUT · masing-masing 36 citra
        </Pill>
      </div>

      {CONDITIONS.map((cond, i) => {
        const style = COND_STYLE[cond];
        const sp = spring({frame: frame - (start + 6 + i * 5), fps, config: {damping: 15, mass: 0.7, stiffness: 115}});
        return (
          <div
            key={cond}
            style={{
              position: 'absolute',
              left: 60 + i * 362,
              top: 314,
              width: 342,
              height: 452,
              ...glass,
              padding: 15,
              boxSizing: 'border-box',
              border: `2px solid ${style.color}66`,
              opacity: sp,
              transform: `translateY(${(1 - sp) * 44}px)`,
            }}
          >
            <div style={{height: 180, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(148,180,214,0.18)'}}>
              <Img
                src={staticFile(datasetImg(cond, 0))}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: cond === 'night' || cond === 'esp32_night' ? 'brightness(1.65) contrast(1.05)' : undefined,
                }}
              />
            </div>
            <div style={{marginTop: 14, fontFamily: MONO, fontSize: 21, fontWeight: 800, color: style.color}}>{style.label}</div>
            <div style={{fontSize: 17, color: COLORS.muted, marginTop: 3}}>{style.sub}</div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 14}}>
              <span style={{fontSize: 68, fontWeight: 900, color: COLORS.text, fontFamily: MONO, lineHeight: 1}}>×{36}</span>
              <span style={{fontSize: 21, fontWeight: 700, color: COLORS.muted}}>citra</span>
            </div>
            <div style={{position: 'absolute', left: 15, right: 15, bottom: 14, height: 3, borderRadius: 99, background: style.color}} />
          </div>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 792,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 16,
          opacity: clamp01((frame - (start + 24)) / 12),
        }}
      >
        <span style={{fontSize: 26, color: COLORS.muted, fontWeight: 600}}>Total data uji:</span>
        <span style={{fontSize: 46, fontWeight: 900, color: COLORS.coral, fontFamily: MONO}}>180</span>
        <span style={{fontSize: 26, color: COLORS.muted, fontWeight: 600}}>citra</span>
        <span style={{marginLeft: 12, fontFamily: MONO, fontSize: 19, color: COLORS.dim}}>5 × 36 = 180</span>
      </div>
    </>
  );
};

/* ---------------- Panel E: total 1.128 ---------------- */
const PanelE: React.FC<{frame: number}> = ({frame}) => {
  const start = l6.startFrame - 4;
  const counterP = clampInterp(frame, [l6.startFrame + 2, l6.startFrame + 34], [0, 1]);
  const value = Math.round(948 + easeOut(counterP) * 180);
  const p = clamp01((frame - start) / 14);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 214,
          textAlign: 'center',
          opacity: p,
          transform: `translateY(${(1 - p) * 20}px)`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 19, letterSpacing: 6, color: COLORS.teal, fontWeight: 700}}>TOTAL CITRA SIAP PAKAI</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 264,
          textAlign: 'center',
          opacity: p,
          transform: `scale(${0.93 + 0.07 * p})`,
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 236,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: -4,
            color: COLORS.text,
            textShadow: `0 0 70px ${COLORS.teal}44`,
          }}
        >
          {formatId(value)}
        </div>
        <div style={{fontSize: 46, fontWeight: 800, letterSpacing: 6, color: COLORS.teal, marginTop: 10}}>CITRA</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 648,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          opacity: clamp01((frame - l6.startFrame - 10) / 12),
        }}
      >
        <div style={{...glass, padding: '16px 26px', display: 'flex', alignItems: 'baseline', gap: 10}}>
          <span style={{fontSize: 38, fontWeight: 900, color: COLORS.teal, fontFamily: MONO}}>948</span>
          <span style={{fontSize: 21, color: COLORS.muted, fontWeight: 600}}>citra latih</span>
        </div>
        <span style={{fontSize: 40, color: COLORS.dim, fontWeight: 700}}>+</span>
        <div style={{...glass, padding: '16px 26px', display: 'flex', alignItems: 'baseline', gap: 10}}>
          <span style={{fontSize: 38, fontWeight: 900, color: COLORS.coral, fontFamily: MONO}}>180</span>
          <span style={{fontSize: 21, color: COLORS.muted, fontWeight: 600}}>citra uji</span>
        </div>
        <span style={{fontSize: 40, color: COLORS.dim, fontWeight: 700}}>=</span>
        <div style={{...glass, padding: '16px 26px', display: 'flex', alignItems: 'baseline', gap: 10, border: `1.5px solid ${COLORS.teal}66`}}>
          <span style={{fontSize: 38, fontWeight: 900, color: COLORS.text, fontFamily: MONO}}>1.128</span>
          <span style={{fontSize: 21, color: COLORS.muted, fontWeight: 600}}>total citra</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 750,
          display: 'flex',
          justifyContent: 'center',
          gap: 12,
          opacity: clamp01((frame - l6.startFrame - 20) / 12),
        }}
      >
        <Pill color={COLORS.blue} size="sm">194 foto asli</Pill>
        <Pill color={COLORS.amber} size="sm">6 skenario</Pill>
        <Pill color={COLORS.coral} size="sm">5 kondisi uji</Pill>
        <Pill color={COLORS.teal} size="sm">anti-leakage: split per group_id</Pill>
      </div>
    </>
  );
};

/* ---------------- Step tracker ---------------- */
const StepTracker: React.FC<{frame: number}> = ({frame}) => {
  const steps = [
    {label: '194 foto asli', color: COLORS.blue, from: l1.startFrame, to: l3.startFrame - 4},
    {label: '948 citra latih', color: COLORS.teal, from: l4.startFrame - 4, to: l5.startFrame - 4},
    {label: '180 citra uji', color: COLORS.coral, from: l5.startFrame - 4, to: l6.startFrame - 4},
    {label: '1.128 total citra', color: COLORS.amber, from: l6.startFrame - 4, to: 100000},
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 872,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        zIndex: 40,
      }}
    >
      {steps.map((step, i) => {
        const reached = frame >= step.from;
        const active = frame >= step.from && frame < step.to;
        return (
          <div key={step.label} style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '9px 17px',
                borderRadius: 999,
                background: active ? `${step.color}22` : 'rgba(10,19,33,0.7)',
                border: `1.5px solid ${active ? step.color : reached ? `${step.color}66` : 'rgba(148,180,214,0.16)'}`,
                color: active ? step.color : reached ? COLORS.text : COLORS.dim,
                fontSize: 19,
                fontWeight: 700,
                boxShadow: active ? `0 0 22px ${step.color}33` : undefined,
              }}
            >
              <span style={{width: 9, height: 9, borderRadius: '50%', background: reached ? step.color : 'rgba(148,180,214,0.3)'}} />
              {step.label}
            </div>
            {i < steps.length - 1 && <span style={{color: COLORS.dim, fontSize: 22}}>→</span>}
          </div>
        );
      })}
    </div>
  );
};

export const S04Dataset: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const endFade = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const aFrom = 0;
  const aTo = l3.startFrame - 10;
  const bFrom = l3.startFrame - 6;
  const bTo = l4.startFrame - 10;
  const cFrom = l4.startFrame - 6;
  const cTo = l5.startFrame - 10;
  const dFrom = l5.startFrame - 6;
  const dTo = l6.startFrame - 10;
  const eFrom = l6.startFrame - 6;

  const oa = windowOpacity(frame, aFrom, aTo, 8);
  const ob = windowOpacity(frame, bFrom, bTo, 8);
  const oc = windowOpacity(frame, cFrom, cTo, 8);
  const od = windowOpacity(frame, dFrom, dTo, 8);
  const oe = windowOpacity(frame, eFrom, 99999, 8);

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <GridBg tone="dark" glowX="65%" glowY="22%">
        {/* Header konteks */}
        <div style={{position: 'absolute', left: 54, top: 104, display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 11, padding: '8px 16px', borderRadius: 999, background: `${COLORS.blue}18`, border: `1.5px solid ${COLORS.blue}66`}}>
            <div style={{width: 30, height: 30, borderRadius: '50%', background: `${COLORS.blue}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: COLORS.blue, fontWeight: 900, fontSize: 15}}>H</div>
            <span style={{fontSize: 18, fontWeight: 800, letterSpacing: 1.4, color: COLORS.blue}}>HENDRIK — DATASET</span>
          </div>
          <div style={{fontSize: 34, fontWeight: 800, color: COLORS.text, letterSpacing: 0.4}}>Kenapa datanya harus lengkap?</div>
        </div>

        {oa > 0 && <div style={{opacity: oa}}><PanelA frame={frame} /></div>}
        {ob > 0 && <div style={{opacity: ob}}><PanelB frame={frame} /></div>}
        {oc > 0 && <div style={{opacity: oc}}><PanelC frame={frame} /></div>}
        {od > 0 && <div style={{opacity: od}}><PanelD frame={frame} /></div>}
        {oe > 0 && <div style={{opacity: oe}}><PanelE frame={frame} /></div>}

        <StepTracker frame={frame} />
      </GridBg>

      <TopChrome section="DATASET" index="04" accent={COLORS.blue} frame={frame} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <Caption sceneId="S04" frame={frame} />

      {[l2.startFrame, l3.startFrame + 6, l4.startFrame, l5.startFrame, l6.startFrame].map((at, i) => (
        <Sequence key={i} from={at} durationInFrames={14}>
          
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
