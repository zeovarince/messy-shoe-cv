import type {ReactNode} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VO_SCENES} from '../data/voTimings';
import {COLORS, FONT, MONO, clamp01, datasetImg, easeInOut, easeOut} from '../theme';
import {Caption, Pill, TopChrome, glass} from '../components/ui';

const S = VO_SCENES.S09;

/* ---------------- Mozaik data ---------------- */

const COLS = 5;
const ROWS = 6;
const TILE_W = 212;
const TILE_H = 122;
const MOSAIC = {left: 806, top: 180, width: COLS * TILE_W, height: ROWS * TILE_H};

const MESSY = [0, 1, 2, 6, 7, 8, 12, 13, 14, 15, 16, 17, 20, 21, 22, 23, 24, 26, 27, 28];
const RAPI = [3, 4, 5, 9, 10, 11, 18, 19, 25, 29];

type Tile = {r: number; c: number; messy: number; rapi: number; at: number};

const TILES: Tile[] = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    TILES.push({
      r,
      c,
      messy: MESSY[(c * 7 + r * 3) % MESSY.length],
      rapi: RAPI[(c * 3 + r * 5) % RAPI.length],
      at: 42 + c * 24 + r * 7,
    });
  }
}
const SWEEP_START = 36;
const SWEEP_END = 42 + (COLS - 1) * 24 + (ROWS - 1) * 7 + 16; // 189
const RAPI_DONE = 42 + (COLS - 1) * 24 + (ROWS - 1) * 7 + 15; // 188

const TileTag: React.FC<{text: string; color: string; opacity: number}> = ({text, color, opacity}) => (
  <div
    style={{
      position: 'absolute',
      left: 6,
      top: 6,
      padding: '2px 6px',
      borderRadius: 5,
      background: 'rgba(5,10,18,0.72)',
      border: `1px solid ${color}88`,
      fontFamily: MONO,
      fontSize: 9.5,
      fontWeight: 800,
      letterSpacing: 0.8,
      color,
      opacity,
      lineHeight: 1.25,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

const Mosaic: React.FC<{frame: number}> = ({frame}) => {
  const sweepP = clamp01((frame - SWEEP_START) / (SWEEP_END - SWEEP_START));
  const sweepVisible = frame >= SWEEP_START && frame <= SWEEP_END + 14;
  const sweepX = sweepP * MOSAIC.width;
  const panelIn = easeOut(clamp01((frame - 8) / 20));

  return (
    <>
      {/* Header mozaik */}
      <div
        style={{
          position: 'absolute',
          left: MOSAIC.left,
          top: 136,
          width: MOSAIC.width,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: panelIn,
          transform: `translateY(${(1 - panelIn) * 12}px)`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: COLORS.amber,
              boxShadow: `0 0 10px ${COLORS.amber}`,
            }}
          />
          <span style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 800, letterSpacing: 2.2, color: COLORS.amber}}>
            CALLBACK VISUAL · MOZAIK DATA RAK
          </span>
        </div>
        <Pill color={frame >= RAPI_DONE ? COLORS.teal : COLORS.amber} size="sm">
          {frame >= RAPI_DONE ? 'RAPI ✓' : 'BERANTAKAN → RAPI'}
        </Pill>
      </div>

      {/* Panel mozaik */}
      <div
        style={{
          position: 'absolute',
          left: MOSAIC.left,
          top: MOSAIC.top,
          width: MOSAIC.width,
          height: MOSAIC.height,
          borderRadius: 20,
          overflow: 'hidden',
          background: '#060C16',
          border: '1.5px solid rgba(148,180,214,0.28)',
          boxShadow: '0 26px 70px rgba(0,0,0,0.5)',
          opacity: panelIn,
          transform: `translateY(${(1 - panelIn) * 22}px)`,
        }}
      >
        {TILES.map((t) => {
          const p = easeInOut(clamp01((frame - t.at) / 15));
          return (
            <div
              key={`${t.r}-${t.c}`}
              style={{
                position: 'absolute',
                left: t.c * TILE_W,
                top: t.r * TILE_H,
                width: TILE_W,
                height: TILE_H,
                overflow: 'hidden',
                background: '#0A1320',
                boxShadow: 'inset 0 0 0 1px rgba(6,12,22,0.85)',
              }}
            >
              {/* Kondisi berantakan */}
              <Img
                src={staticFile(datasetImg('orig', t.messy))}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: 1 - p,
                  transform: `scale(${1 + 0.07 * p})`,
                  filter: 'saturate(0.92) brightness(0.9)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(180deg, rgba(255,107,94,0.14), rgba(26,6,6,0.24)), radial-gradient(ellipse at center, transparent 45%, rgba(26,6,6,0.5) 100%)',
                  opacity: 1 - p,
                }}
              />
              <TileTag text="BERANTAKAN" color={COLORS.coral} opacity={clamp01(1 - p * 1.6)} />

              {/* Kondisi rapi */}
              <Img
                src={staticFile(datasetImg('orig', t.rapi))}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: p,
                  transform: `scale(${1 + 0.06 * (1 - p)})`,
                  filter: 'saturate(1.02) brightness(1.02)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(180deg, rgba(37,194,174,0.10), rgba(4,18,20,0.16)), radial-gradient(ellipse at center, transparent 45%, rgba(4,16,18,0.42) 100%)',
                  opacity: p,
                }}
              />
              <TileTag text="RAPI" color={COLORS.teal} opacity={clamp01(p * 1.6 - 0.6)} />
            </div>
          );
        })}

        {/* Sapuan scan teal */}
        {sweepVisible && (
          <>
            <div
              style={{
                position: 'absolute',
                left: sweepX - 110,
                top: 0,
                bottom: 0,
                width: 220,
                background: 'linear-gradient(90deg, transparent, rgba(37,194,174,0.22), transparent)',
                opacity: Math.min(clamp01((frame - SWEEP_START) / 8), clamp01((SWEEP_END + 14 - frame) / 14)),
                pointerEvents: 'none',
                zIndex: 5,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: sweepX - 1.5,
                top: 0,
                bottom: 0,
                width: 3,
                background: COLORS.teal,
                boxShadow: `0 0 20px ${COLORS.teal}, 0 0 46px ${COLORS.teal}aa`,
                opacity: Math.min(clamp01((frame - SWEEP_START) / 8), clamp01((SWEEP_END + 14 - frame) / 14)),
                pointerEvents: 'none',
                zIndex: 6,
              }}
            />
          </>
        )}
      </div>

      {/* Catatan kecil di bawah mozaik */}
      <div
        style={{
          position: 'absolute',
          left: MOSAIC.left,
          top: MOSAIC.top + MOSAIC.height + 10,
          width: MOSAIC.width,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: MONO,
          fontSize: 12,
          color: COLORS.dim,
          letterSpacing: 0.5,
          opacity: panelIn,
        }}
      >
        <span>30 slot mozaik · contoh citra val_orig dari dataset</span>
        <span>194 foto asli · 1.128 citra multi-skenario</span>
      </div>
    </>
  );
};

/* ---------------- Baris statistik ---------------- */

const StatRow: React.FC<{
  frame: number;
  fps: number;
  top: number;
  at: number;
  label: string;
  value: string;
  unit: string;
  desc: string;
  color: string;
}> = ({frame, fps, top, at, label, value, unit, desc, color}) => {
  const s = spring({frame: frame - at, fps, config: {damping: 16, mass: 0.7, stiffness: 110}});
  const barP = easeOut(clamp01((frame - at - 4) / 28));
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.16 + at * 0.03);

  return (
    <div
      style={{
        position: 'absolute',
        left: 54,
        top,
        width: 700,
        height: 116,
        borderRadius: 18,
        background: 'rgba(10,19,33,0.9)',
        border: `1.5px solid ${color}55`,
        boxShadow: `0 18px 44px rgba(0,0,0,0.38), 0 0 ${12 + 8 * glow}px ${color}14`,
        overflow: 'hidden',
        boxSizing: 'border-box',
        opacity: Math.min(1, s * 1.5),
        transform: `translateX(${(1 - s) * -34}px)`,
      }}
    >
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, background: color}} />
      <div
        style={{
          position: 'absolute',
          left: 26,
          top: 32,
          display: 'flex',
          alignItems: 'baseline',
          gap: 8,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            fontFamily: MONO,
            fontSize: 52,
            fontWeight: 900,
            color: COLORS.text,
            lineHeight: 1,
            letterSpacing: -1.2,
          }}
        >
          {value}
        </span>
        <span style={{fontSize: 19, fontWeight: 800, color: COLORS.text}}>{unit}</span>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 24,
          top: 14,
          fontFamily: MONO,
          fontSize: 11.5,
          letterSpacing: 2.2,
          color,
          fontWeight: 800,
        }}
      >
        {label}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 312,
          top: 28,
          width: 360,
          fontSize: 16,
          lineHeight: 1.4,
          color: COLORS.muted,
          fontWeight: 600,
        }}
      >
        {desc}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 312,
          top: 90,
          width: 360,
          height: 6,
          borderRadius: 99,
          background: 'rgba(148,180,214,0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${barP * 100}%`,
            height: '100%',
            borderRadius: 99,
            background: `linear-gradient(90deg, ${color}77, ${color})`,
            boxShadow: `0 0 10px ${color}`,
          }}
        />
      </div>
    </div>
  );
};

/* ---------------- Chip pencapaian ---------------- */

const Chip: React.FC<{frame: number; at: number; text: string; color: string}> = ({frame, at, text, color}) => {
  const p = easeOut(clamp01((frame - at) / 14));
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: '7px 13px',
        borderRadius: 999,
        background: `${color}14`,
        border: `1.5px solid ${color}55`,
        fontFamily: MONO,
        fontSize: 13.5,
        fontWeight: 800,
        letterSpacing: 0.4,
        color,
        whiteSpace: 'nowrap',
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px)`,
      }}
    >
      <span style={{fontSize: 12, lineHeight: 1}}>✓</span>
      {text}
    </div>
  );
};

/* ---------------- Scene ---------------- */

const formatRibu = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const S09Penutup: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const endFade = interpolate(frame, [durationInFrames - 14, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const startFade = 1 - clamp01(frame / 9);

  const bgP = easeOut(clamp01(frame / 24));
  const headerP = easeOut(clamp01((frame - 6) / 18));

  const c1 = easeOut(clamp01((frame - 38) / 28));
  const c2 = easeOut(clamp01((frame - 100) / 30));
  const c3 = easeOut(clamp01((frame - 235) / 30));

  const v1 = String(Math.round(194 * c1));
  const v2 = formatRibu(Math.round(1128 * c2));
  const v3 = `${(99.44 * c3).toFixed(2).replace('.', ',')}%`;

  const futureP = spring({frame: frame - 366, fps, config: {damping: 16, mass: 0.7, stiffness: 120}});
  const creditsP = spring({frame: frame - 404, fps, config: {damping: 17, mass: 0.75, stiffness: 110}});

  const titleWords: ReactNode = (
    <>
      Mata Kedua <span style={{color: COLORS.teal}}>untuk Lab</span>
    </>
  );

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      {/* Latar lab */}
      <AbsoluteFill style={{transform: `scale(${1.07 - 0.05 * bgP})`, opacity: bgP}}>
        <Img
          src={staticFile('backgrounds/lab_sister_bg.jpg')}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(90deg, rgba(5,10,19,0.95) 0%, rgba(5,10,19,0.92) 40%, rgba(6,12,22,0.72) 72%, rgba(5,10,19,0.62) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(1100px 700px at 70% 22%, rgba(37,194,174,0.14), transparent 65%), linear-gradient(180deg, rgba(5,10,19,0.62) 0%, transparent 24%, transparent 74%, rgba(4,8,15,0.9) 100%)',
        }}
      />

      {/* ----- Kolom kiri ----- */}
      <div
        style={{
          position: 'absolute',
          left: 54,
          top: 128,
          fontFamily: MONO,
          fontSize: 13.5,
          fontWeight: 800,
          letterSpacing: 3,
          color: COLORS.amber,
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * 12}px)`,
        }}
      >
        PENUTUP · CALLBACK KE RAK SEPATU
      </div>

      <div
        style={{
          position: 'absolute',
          left: 54,
          top: 152,
          fontSize: 60,
          fontWeight: 900,
          letterSpacing: -0.6,
          color: COLORS.text,
          lineHeight: 1.1,
          whiteSpace: 'nowrap',
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * 16}px)`,
          textShadow: '0 10px 34px rgba(0,0,0,0.5)',
        }}
      >
        {titleWords}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 226,
          fontSize: 21,
          fontWeight: 600,
          color: COLORS.muted,
          opacity: clamp01((frame - 16) / 16),
        }}
      >
        Dari data nyata, untuk lab yang lebih tertib.
      </div>

      {/* Chip pencapaian */}
      <div style={{position: 'absolute', left: 56, top: 270, display: 'flex', gap: 9}}>
        <Chip frame={frame} at={188} text="Akurat di foto bagus" color={COLORS.teal} />
        <Chip frame={frame} at={214} text="Andal di kamera sederhana" color={COLORS.amber} />
        <Chip frame={frame} at={240} text="Tahan kondisi gelap" color={COLORS.blue} />
      </div>

      {/* Tiga angka utama */}
      <StatRow
        frame={frame}
        fps={fps}
        top={326}
        at={38}
        label="DATA ASLI"
        value={v1}
        unit="foto asli"
        desc="97 berantakan · 97 rapi · split per grup rak"
        color={COLORS.amber}
      />
      <StatRow
        frame={frame}
        fps={fps}
        top={454}
        at={100}
        label="MULTI-SKENARIO"
        value={v2}
        unit="citra"
        desc="948 latih + 180 uji · 5 kondisi nyata"
        color={COLORS.teal}
      />
      <StatRow
        frame={frame}
        fps={fps}
        top={582}
        at={235}
        label="PURE YOLO V2"
        value={v3}
        unit="rata-rata"
        desc="4× 100% + 97,22% ESP32 Malam · unggul 31,66 poin"
        color={COLORS.blue}
      />

      {/* Chip masa depan */}
      <div
        style={{
          position: 'absolute',
          left: 54,
          top: 716,
          width: 700,
          height: 64,
          borderRadius: 18,
          ...glass,
          background: 'rgba(9,22,32,0.9)',
          border: `1.5px solid ${COLORS.teal}66`,
          boxShadow: `0 18px 46px rgba(0,0,0,0.4), 0 0 28px rgba(37,194,174,0.12)`,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '0 20px',
          boxSizing: 'border-box',
          opacity: Math.min(1, futureP * 1.5),
          transform: `translateY(${(1 - futureP) * 18}px) scale(${0.96 + 0.04 * futureP})`,
          transformOrigin: 'left center',
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 11,
            background: `${COLORS.teal}22`,
            border: `1.5px solid ${COLORS.teal}77`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: COLORS.teal,
            fontFamily: MONO,
            fontSize: 20,
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          →
        </div>
        <div style={{flex: 1, minWidth: 0}}>
          <div style={{fontFamily: MONO, fontSize: 11.5, letterSpacing: 2, color: COLORS.teal, fontWeight: 800}}>
            KE DEPAN
          </div>
          <div style={{fontSize: 21, fontWeight: 800, color: COLORS.text, marginTop: 2, whiteSpace: 'nowrap'}}>
            Sistem bisa terus belajar dari data baru
          </div>
        </div>
        <div
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            background: COLORS.teal,
            boxShadow: `0 0 12px ${COLORS.teal}`,
            opacity: 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.2)),
            flexShrink: 0,
          }}
        />
      </div>

      {/* Kredit tim */}
      <div
        style={{
          position: 'absolute',
          left: 54,
          top: 798,
          width: 700,
          height: 126,
          borderRadius: 18,
          ...glass,
          background: 'rgba(10,19,33,0.92)',
          border: `1.5px solid ${COLORS.amber}44`,
          boxSizing: 'border-box',
          padding: '15px 24px 12px',
          opacity: Math.min(1, creditsP * 1.5),
          transform: `translateY(${(1 - creditsP) * 20}px)`,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: MONO, fontSize: 11.5, letterSpacing: 2.2, color: COLORS.amber, fontWeight: 800}}>
            KREDIT · TIM PENGEMBANG
          </span>
          <span style={{fontFamily: MONO, fontSize: 11.5, letterSpacing: 1.8, color: COLORS.muted, fontWeight: 700}}>
            TERIMA KASIH
          </span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 10}}>
          <span style={{fontSize: 31, fontWeight: 900, color: COLORS.amber, letterSpacing: 0.6}}>RAFFI</span>
          <span style={{fontSize: 26, color: COLORS.dim, fontWeight: 800}}>·</span>
          <span style={{fontSize: 31, fontWeight: 900, color: COLORS.blue, letterSpacing: 0.6}}>HENDRIK</span>
          <span style={{fontSize: 26, color: COLORS.dim, fontWeight: 800}}>·</span>
          <span style={{fontSize: 31, fontWeight: 900, color: COLORS.teal, letterSpacing: 0.6}}>RIEL</span>
        </div>
        <div
          style={{
            marginTop: 10,
            paddingTop: 9,
            borderTop: '1px solid rgba(148,180,214,0.14)',
            fontSize: 15,
            color: COLORS.muted,
            fontWeight: 600,
            letterSpacing: 0.2,
          }}
        >
          Mata Kedua untuk Lab · Proyek Computer Vision
        </div>
      </div>

      {/* ----- Kolom kanan: mozaik ----- */}
      <Mosaic frame={frame} />

      <TopChrome section="PENUTUP" index="09" accent={COLORS.amber} frame={frame} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: startFade, zIndex: 99}} />
      <Caption sceneId="S09" frame={frame} />

      {[
        {at: 4, file: 'whoosh.wav', vol: 0.22, dur: 24},
        {at: 38, file: 'pop.wav', vol: 0.22, dur: 10},
        {at: 100, file: 'pop.wav', vol: 0.22, dur: 10},
        {at: 235, file: 'pop.wav', vol: 0.22, dur: 10},
        {at: 188, file: 'ui_tick.wav', vol: 0.24, dur: 8},
        {at: 214, file: 'ui_tick.wav', vol: 0.24, dur: 8},
        {at: 240, file: 'ui_tick.wav', vol: 0.24, dur: 8},
        {at: 366, file: 'pop.wav', vol: 0.24, dur: 10},
        {at: 406, file: 'ding.wav', vol: 0.22, dur: 40},
      ].map((item, i) => (
        <Sequence key={`s09-sfx-${i}`} from={item.at} durationInFrames={item.dur}>
          
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
