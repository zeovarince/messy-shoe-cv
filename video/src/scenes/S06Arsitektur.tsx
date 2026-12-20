import type {CSSProperties} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VO_SCENES} from '../data/voTimings';
import {COLORS, FONT, MONO, clamp01, datasetImg, easeOut, rand} from '../theme';
import {Caption, GridBg, Pill, TopChrome, glass} from '../components/ui';

const S = VO_SCENES.S06;
const l1 = S.lineById.s06_l1;
const l2 = S.lineById.s06_l2;
const l3 = S.lineById.s06_l3;
const l4 = S.lineById.s06_l4;
const l5 = S.lineById.s06_l5;
const l6 = S.lineById.s06_l6;
const l7 = S.lineById.s06_l7;
const l8 = S.lineById.s06_l8;

const CARD_TOP = 224;
const CARD_H = 540;

const B_FROM = l5.startFrame - 8;
const C_FROM = l6.startFrame - 8;
const D_FROM = l8.startFrame - 8;

const win = (frame: number, from: number, to: number, fade = 10): number => {
  if (frame < from || frame >= to) return 0;
  return Math.min(clamp01((frame - from) / fade), clamp01((to - frame) / fade));
};

/* ---------------- Atom visual ---------------- */

const FlowArrow: React.FC<{
  left: number;
  width: number;
  color: string;
  frame: number;
  active: number;
  label?: string;
  top?: number;
}> = ({left, width, color, frame, active, label, top = 468}) => {
  if (active <= 0) return null;
  return (
    <div style={{position: 'absolute', left, top, width, height: 52, opacity: Math.min(1, active)}}>
      {label && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            textAlign: 'center',
            fontFamily: MONO,
            fontSize: 13,
            letterSpacing: 1.2,
            fontWeight: 700,
            color,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: 4,
          right: 12,
          top: 34,
          height: 2,
          background: `linear-gradient(90deg, ${color}22, ${color}aa)`,
          borderRadius: 99,
        }}
      />
      {[0, 1, 2].map((k) => {
        const t = (((frame * 0.014 + k / 3) % 1) + 1) % 1;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              top: 30,
              left: 6 + t * Math.max(1, width - 30),
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: color,
              boxShadow: `0 0 12px ${color}`,
              opacity: Math.sin(Math.PI * t) * active,
            }}
          />
        );
      })}
      <svg width={16} height={18} viewBox="0 0 16 18" style={{position: 'absolute', right: 2, top: 26}}>
        <path d="M2 2 L14 9 L2 16 Z" fill={color} />
      </svg>
    </div>
  );
};

const RielHeader: React.FC = () => (
  <div style={{position: 'absolute', left: 54, top: 104, display: 'flex', alignItems: 'center', gap: 16, zIndex: 25}}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '7px 16px 7px 9px',
        borderRadius: 999,
        background: `${COLORS.teal}16`,
        border: `1.5px solid ${COLORS.teal}66`,
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: `${COLORS.teal}30`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          fontWeight: 900,
          fontSize: 15,
          color: COLORS.teal,
        }}
      >
        R
      </div>
      <span style={{fontSize: 16, fontWeight: 800, letterSpacing: 1.8, color: COLORS.teal}}>
        RIEL · ARSITEKTUR YOLO
      </span>
    </div>
    <div style={{fontSize: 19, fontWeight: 600, color: COLORS.muted, letterSpacing: 0.3}}>
      Bagaimana YOLOv8n-cls membaca rak sepatu
    </div>
  </div>
);

/* ---------------- TAHAP 1: Pipeline ---------------- */

const BackboneGrid: React.FC<{layer: number; frame: number; energy: number}> = ({layer, frame, energy}) => {
  const size = 5;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 9}}>
      <div
        style={{
          width: 104,
          height: 104,
          padding: 7,
          borderRadius: 14,
          background: '#08131A',
          border: `1.5px solid rgba(37,194,174,${0.25 + 0.4 * energy})`,
          boxShadow: `0 0 ${14 + 14 * energy}px rgba(37,194,174,${0.08 + 0.2 * energy})`,
          boxSizing: 'border-box',
        }}
      >
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${size}, 1fr)`, gap: 2.5, width: '100%', height: '100%'}}>
          {Array.from({length: size * size}).map((_, i) => {
            const c = i % size;
            const r = Math.floor(i / size);
            const base = rand(layer * 101 + i * 7 + 3);
            const wave = 0.5 + 0.5 * Math.sin(frame * 0.13 - layer * 1.1 - (c + r) * 0.62);
            const a = clamp01(0.14 + 0.42 * base + 0.5 * wave * (0.35 + 0.65 * energy));
            const hot = a > 0.78;
            return (
              <div
                key={i}
                style={{
                  borderRadius: 2.5,
                  background: hot ? COLORS.text : COLORS.teal,
                  opacity: hot ? 0.95 : 0.2 + a * 0.72,
                  boxShadow: hot ? `0 0 8px ${COLORS.teal}` : undefined,
                }}
              />
            );
          })}
        </div>
      </div>
      <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 1.4, color: COLORS.muted, fontWeight: 700}}>
        Conv {layer + 1}
      </div>
    </div>
  );
};

const StagePipeline: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  // Timing internal (lihat voScript S06 l3 & l4)
  const inputP = easeOut(clamp01((frame - l1.startFrame - 8) / 16));
  const resizePulse = clamp01((frame - l3.startFrame) / 12) * (1 - clamp01((frame - (l3.startFrame + 95)) / 20));
  const backboneIn = easeOut(clamp01((frame - l3.startFrame - 60) / 20));
  const backboneEnergy = clamp01((frame - l3.startFrame - 75) / 50) * (1 - clamp01((frame - (l4.startFrame + 40)) / 80));
  const chips = [
    {label: 'tepi', at: l3.startFrame + 182},
    {label: 'tekstur', at: l3.startFrame + 196},
    {label: 'pola susunan', at: l3.startFrame + 212},
  ];
  const vectorIn = easeOut(clamp01((frame - (l3.startFrame + 230)) / 20));
  const classifierIn = easeOut(clamp01((frame - (l4.startFrame - 4)) / 14));
  const probP = easeOut(clamp01((frame - (l4.startFrame + 36)) / 78));
  const rapiPct = Math.round(50 + probP * 49);
  const berPct = 100 - rapiPct;
  const total = 28;

  const arrow1 = clamp01((frame - (l3.startFrame + 48)) / 16);
  const arrow2 = clamp01((frame - (l3.startFrame + 200)) / 16);
  const arrow3 = clamp01((frame - (l4.startFrame - 18)) / 16);

  const cardBase: CSSProperties = {
    position: 'absolute',
    top: CARD_TOP,
    height: CARD_H,
    boxSizing: 'border-box',
    padding: '20px 22px',
    ...glass,
    background: 'rgba(11, 21, 37, 0.9)',
    overflow: 'hidden',
  };

  return (
    <AbsoluteFill>
      {/* INPUT */}
      <div style={{...cardBase, left: 56, width: 258, opacity: inputP, transform: `translateY(${(1 - inputP) * 22}px)`}}>
        <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.6, color: COLORS.blue, fontWeight: 800}}>
          INPUT
        </div>
        <div style={{fontSize: 23, fontWeight: 800, color: COLORS.text, marginTop: 4}}>Gambar mentah</div>
        <div
          style={{
            position: 'relative',
            marginTop: 16,
            width: '100%',
            height: 196,
            borderRadius: 14,
            overflow: 'hidden',
            border: `2px solid ${COLORS.blue}${resizePulse > 0.3 ? 'cc' : '55'}`,
            boxShadow: `0 0 ${10 + resizePulse * 26}px ${COLORS.blue}${resizePulse > 0.3 ? '55' : '22'}`,
            background: '#050A12',
          }}
        >
          <Img
            src={staticFile(datasetImg('orig', 3))}
            style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.025 * Math.sin(frame * 0.08) * resizePulse})`}}
          />
          <div style={{position: 'absolute', inset: 0, border: '1px solid rgba(238,244,251,0.14)', borderRadius: 12}} />
          <div
            style={{
              position: 'absolute',
              left: 8,
              bottom: 7,
              padding: '3px 8px',
              borderRadius: 6,
              background: 'rgba(6,12,22,0.82)',
              fontFamily: MONO,
              fontSize: 11,
              letterSpacing: 1,
              color: 'rgba(238,244,251,0.8)',
            }}
          >
            img_03.jpg · rapi
          </div>
        </div>
        <div style={{marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap'}}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 31,
              fontWeight: 900,
              color: resizePulse > 0.15 ? COLORS.blue : COLORS.text,
              letterSpacing: -0.5,
            }}
          >
            224 × 224
          </span>
        </div>
        <div style={{fontSize: 16, color: COLORS.muted, marginTop: 4, lineHeight: 1.35}}>diperkecil dari foto asli</div>
        <div
          style={{
            position: 'absolute',
            left: 22,
            right: 22,
            bottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: MONO,
            fontSize: 12,
            letterSpacing: 1.4,
            color: COLORS.blue,
            fontWeight: 700,
          }}
        >
          <span style={{width: 7, height: 7, borderRadius: '50%', background: COLORS.blue}} />
          RESIZE · NORMALISASI
        </div>
      </div>

      <FlowArrow left={314} width={90} color={COLORS.blue} frame={frame} active={arrow1} label="gambar" top={450} />

      {/* BACKBONE CNN */}
      <div
        style={{
          ...cardBase,
          left: 404,
          width: 420,
          opacity: inputP * (0.82 + 0.18 * backboneIn),
          border: `1.5px solid rgba(37,194,174,${0.22 + 0.4 * backboneEnergy})`,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.6, color: COLORS.teal, fontWeight: 800}}>
            BACKBONE CNN
          </div>
          <Pill color={COLORS.teal} size="sm">
            YOLOv8n-cls
          </Pill>
        </div>
        <div style={{fontSize: 23, fontWeight: 800, color: COLORS.text, marginTop: 4}}>Ekstraksi ciri visual</div>

        <div
          style={{
            marginTop: 26,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: 18,
            opacity: 0.55 + 0.45 * backboneIn,
          }}
        >
          {[0, 1, 2].map((layer) => (
            <BackboneGrid key={layer} layer={layer} frame={frame} energy={0.35 + 0.65 * backboneEnergy} />
          ))}
        </div>

        <div style={{marginTop: 22, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center'}}>
          {chips.map((chip) => {
            const p = spring({frame: frame - chip.at, fps, config: {damping: 14, mass: 0.6, stiffness: 130}});
            return (
              <div
                key={chip.label}
                style={{
                  padding: '6px 11px',
                  borderRadius: 9,
                  fontFamily: MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  color: COLORS.teal,
                  background: `${COLORS.teal}14`,
                  border: `1px solid ${COLORS.teal}55`,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 12}px) scale(${0.9 + 0.1 * p})`,
                }}
              >
                {chip.label}
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: 'absolute',
            left: 22,
            right: 22,
            bottom: 19,
            fontSize: 15,
            color: COLORS.muted,
            lineHeight: 1.35,
            fontWeight: 500,
          }}
        >
          Layer konvolusi membaca tepi, tekstur, dan pola susunan sepatu.
        </div>
      </div>

      <FlowArrow left={824} width={90} color={COLORS.teal} frame={frame} active={arrow2} label="ciri visual" top={450} />

      {/* FEATURE VECTOR */}
      <div
        style={{
          ...cardBase,
          left: 914,
          width: 314,
          opacity: inputP * (0.75 + 0.25 * vectorIn),
          border: `1.5px solid rgba(37,194,174,${0.2 + 0.35 * vectorIn})`,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.4, color: COLORS.teal, fontWeight: 800}}>
          FEATURE VECTOR
        </div>
        <div style={{fontSize: 23, fontWeight: 800, color: COLORS.text, marginTop: 4}}>Vektor fitur</div>

        <div
          style={{
            marginTop: 26,
            height: 250,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 4,
            padding: '0 2px',
            borderBottom: '1px solid rgba(148,180,214,0.25)',
          }}
        >
          {Array.from({length: total}).map((_, i) => {
            const base = 18 + rand(i * 17 + 5) * 80;
            const p = clamp01((frame - (l3.startFrame + 232 + i * 2.1)) / 22);
            const scanPos = ((frame - l3.startFrame) * 0.9) % 46;
            const lit = Math.abs(i - scanPos) < 2 ? 1 : 0;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${Math.max(3, base * easeOut(p))}%`,
                  borderRadius: '4px 4px 2px 2px',
                  background: lit
                    ? `linear-gradient(180deg, ${COLORS.text}, ${COLORS.teal})`
                    : `linear-gradient(180deg, ${COLORS.teal}, ${COLORS.blue}66)`,
                  opacity: p > 0 ? 0.45 + 0.55 * p : 0.16,
                  boxShadow: lit ? `0 0 12px ${COLORS.teal}` : undefined,
                }}
              />
            );
          })}
        </div>

        <div style={{marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: MONO, fontSize: 13, color: COLORS.muted, letterSpacing: 0.8}}>[ angka numerik ]</span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 13,
              fontWeight: 800,
              color: COLORS.teal,
              opacity: clamp01((frame - (l3.startFrame + 300)) / 16),
            }}
          >
            ✓ diekstrak
          </span>
        </div>
        <div style={{position: 'absolute', left: 22, right: 22, bottom: 19, fontSize: 15, color: COLORS.muted, lineHeight: 1.35}}>
          Ciri visual diringkas menjadi deretan angka.
        </div>
      </div>

      <FlowArrow left={1228} width={90} color={COLORS.amber} frame={frame} active={arrow3} label="vektor" top={450} />

      {/* CLASSIFIER */}
      <div
        style={{
          ...cardBase,
          left: 1318,
          width: 542,
          border: `1.5px solid rgba(245,185,66,${0.2 + 0.35 * classifierIn})`,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.6, color: COLORS.amber, fontWeight: 800}}>
            CLASSIFIER
          </div>
          <Pill color={COLORS.amber} size="sm">
            Linear → Softmax
          </Pill>
        </div>
        <div style={{fontSize: 23, fontWeight: 800, color: COLORS.text, marginTop: 4}}>Dua probabilitas kelas</div>

        <div
          style={{
            marginTop: 20,
            padding: '14px 16px',
            borderRadius: 14,
            background: 'rgba(148,180,214,0.07)',
            border: '1px solid rgba(148,180,214,0.16)',
            opacity: 0.5 + 0.5 * classifierIn,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: MONO, fontSize: 15, fontWeight: 700, color: COLORS.muted}}>
            <span>vektor fitur</span>
            <span style={{color: COLORS.dim}}>→</span>
            <span style={{color: COLORS.amber}}>Linear</span>
            <span style={{color: COLORS.dim}}>→</span>
            <span style={{color: COLORS.amber}}>Softmax</span>
            <span style={{color: COLORS.dim}}>→</span>
            <span style={{color: COLORS.text}}>probabilitas</span>
          </div>
        </div>

        {frame < l4.startFrame - 6 ? (
          <div
            style={{
              marginTop: 34,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              opacity: 0.45,
            }}
          >
            <div style={{fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: COLORS.dim}}>MENUNGGU VEKTOR FITUR…</div>
            <div style={{display: 'flex', gap: 8}}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: COLORS.amber,
                    opacity: 0.3 + 0.6 * Math.abs(Math.sin(frame * 0.12 - i * 0.8)),
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div style={{marginTop: 18, opacity: classifierIn}}>
            {[
              {label: 'RAPI', pct: rapiPct, color: COLORS.teal, grad: `linear-gradient(90deg, ${COLORS.tealDark}, ${COLORS.teal})`},
              {label: 'BERANTAKAN', pct: berPct, color: COLORS.coral, grad: `linear-gradient(90deg, ${COLORS.coralDark}, ${COLORS.coral})`},
            ].map((row, i) => (
              <div key={row.label} style={{marginTop: i === 0 ? 0 : 20}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                  <span style={{fontSize: 25, fontWeight: 900, letterSpacing: 1.8, color: row.color}}>{row.label}</span>
                  <span style={{fontFamily: MONO, fontSize: 54, fontWeight: 900, color: COLORS.text, lineHeight: 1}}>
                    {row.pct}%
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 8,
                    height: 20,
                    borderRadius: 8,
                    background: 'rgba(148,180,214,0.12)',
                    border: '1px solid rgba(148,180,214,0.16)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(row.pct, 1.4)}%`,
                      height: '100%',
                      borderRadius: 6,
                      background: row.grad,
                      boxShadow: `0 0 16px ${row.color}55`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            left: 22,
            right: 22,
            bottom: 19,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 15,
            color: COLORS.muted,
          }}
        >
          <span>Kelas: rapi / berantakan</span>
          <span style={{fontFamily: MONO, color: COLORS.dim}}>total 100%</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- TAHAP 2: Fine-tune ---------------- */

const StageFinetune: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const start = B_FROM;
  const cardsIn = clamp01((frame - start - 1) / 12);
  const pretrainedP = clamp01((frame - l5.startFrame + 4) / 12);
  const flowP = clamp01((frame - (l5.startFrame + 48)) / 14);
  const finePulse = clamp01((frame - (l5.startFrame + 82)) / 14) * (1 - clamp01((frame - (l5.startFrame + 150)) / 24));
  const epochStart = l5.startFrame + 146;
  const epochEnd = l5.startFrame + 232;
  const raw = clamp01((frame - epochStart) / (epochEnd - epochStart));
  const completed = Math.min(8, Math.floor(raw * 8 + 0.0001));
  const done = raw >= 1;
  const batchP = spring({frame: frame - (l5.startFrame + 180), fps, config: {damping: 14, mass: 0.6, stiffness: 130}});
  const loss = 0.62 - raw * 0.55;
  const conditions = ['orig', 'lowres', 'esp32', 'night', 'esp32_night'] as const;
  const condLabels: Record<string, string> = {
    orig: 'Asli',
    lowres: 'Low-res',
    esp32: 'ESP32',
    night: 'Malam',
    esp32_night: 'ESP32 Malam',
  };

  return (
    <AbsoluteFill style={{opacity: cardsIn}}>
      {/* Kartu kiri: pretrained → fine-tune */}
      <div style={{position: 'absolute', left: 54, top: 196, width: 836, height: 716, ...glass, padding: '28px 32px', boxSizing: 'border-box', background: 'rgba(11,21,37,0.9)', overflow: 'hidden'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: 3, color: COLORS.teal, fontWeight: 800}}>
            FINE-TUNE
          </div>
          <Pill color={COLORS.teal} size="sm">
            948 citra multi-skenario
          </Pill>
        </div>
        <div style={{fontSize: 40, fontWeight: 900, color: COLORS.text, marginTop: 8, letterSpacing: 0.3}}>
          Mulai pretrained, lalu fine-tune
        </div>

        {/* Blok pretrained */}
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '17px 20px',
            borderRadius: 16,
            background: 'rgba(148,180,214,0.07)',
            border: '1px solid rgba(148,180,214,0.22)',
            opacity: pretrainedP,
            transform: `translateY(${(1 - pretrainedP) * 14}px)`,
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              background: 'rgba(148,180,214,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke={COLORS.muted} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="16" cy="16" r="5" />
              <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.9 2.9M22.3 22.3l2.9 2.9M25.2 6.8l-2.9 2.9M9.7 22.3l-2.9 2.9" />
            </svg>
          </div>
          <div>
            <div style={{fontSize: 16, fontFamily: MONO, letterSpacing: 1.6, color: COLORS.muted, fontWeight: 700}}>LANGKAH 0</div>
            <div style={{fontSize: 28, fontWeight: 800, color: COLORS.text}}>Bobot pretrained</div>
            <div style={{fontSize: 18, color: COLORS.muted, marginTop: 2}}>Sudah mengenal ciri visual umum dari data besar.</div>
          </div>
        </div>

        {/* Panah turun */}
        <div style={{height: 42, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: flowP}}>
          <svg width="30" height="34" viewBox="0 0 30 34" fill="none" stroke={COLORS.teal} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3v24M6 18l9 10 9-10" />
          </svg>
        </div>

        {/* Blok fine-tune */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '17px 20px',
            borderRadius: 16,
            background: `rgba(37,194,174,${0.08 + 0.1 * finePulse})`,
            border: `2px solid ${COLORS.teal}${finePulse > 0.1 ? 'dd' : '66'}`,
            boxShadow: `0 0 ${18 + 34 * finePulse}px ${COLORS.teal}${finePulse > 0.1 ? '44' : '18'}`,
            opacity: 0.5 + 0.5 * flowP,
            transform: `translateY(${(1 - flowP) * 14}px)`,
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              background: `${COLORS.teal}22`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke={COLORS.teal} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 24l7-8 5 4 7-9 5 5" />
              <path d="M5 29h24" />
            </svg>
          </div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 16, fontFamily: MONO, letterSpacing: 1.6, color: COLORS.teal, fontWeight: 800}}>FINE-TUNE SELURUH LAPISAN</div>
            <div style={{fontSize: 28, fontWeight: 800, color: COLORS.text}}>Model belajar dari data multi-skenario</div>
          </div>
          <div style={{opacity: clamp01((frame - (l5.startFrame + 104)) / 12), color: COLORS.teal, fontSize: 30, fontWeight: 900}}>✓</div>
        </div>

        {/* Mosaik 5 kondisi */}
        <div style={{marginTop: 24}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: COLORS.muted, fontWeight: 700}}>
              SATU FOTO → LIMA KONDISI SIMULASI
            </div>
            <div style={{fontFamily: MONO, fontSize: 14, color: COLORS.teal, fontWeight: 800}}>× 6 skenario</div>
          </div>
          <div style={{marginTop: 12, display: 'flex', gap: 10}}>
            {conditions.map((cond, i) => {
              const p = spring({frame: frame - (l5.startFrame + 92 + i * 6), fps, config: {damping: 16, mass: 0.6, stiffness: 120}});
              return (
                <div key={cond} style={{flex: 1, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.92 + 0.08 * p})`}}>
                  <div style={{height: 82, borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(148,180,214,0.25)', background: '#050A12'}}>
                    <Img
                      src={staticFile(datasetImg(cond, 12))}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: cond === 'night' || cond === 'esp32_night' ? 'brightness(1.55) contrast(1.05)' : undefined,
                      }}
                    />
                  </div>
                  <div style={{marginTop: 6, textAlign: 'center', fontFamily: MONO, fontSize: 12, color: COLORS.muted, fontWeight: 700}}>
                    {condLabels[cond]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Kartu kanan: training run */}
      <div
        style={{
          position: 'absolute',
          left: 920,
          top: 196,
          width: 946,
          height: 716,
          ...glass,
          padding: '28px 34px',
          boxSizing: 'border-box',
          background: 'rgba(11,21,37,0.9)',
          border: `1.5px solid rgba(37,194,174,${0.25 + 0.35 * raw})`,
          overflow: 'hidden',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: 3, color: COLORS.amber, fontWeight: 800}}>
            TRAINING RUN
          </div>
          <div style={{display: 'flex', gap: 10}}>
            <Pill color={COLORS.teal} size="sm">
              8 epoch
            </Pill>
            <Pill color={COLORS.amber} size="sm">
              batch 16
            </Pill>
          </div>
        </div>

        <div style={{marginTop: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
          <div>
            <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: 2.6, color: COLORS.muted, fontWeight: 700}}>EPOCH</div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4}}>
              <span style={{fontFamily: MONO, fontSize: 132, lineHeight: 0.95, fontWeight: 900, color: COLORS.text, letterSpacing: -3}}>
                {raw <= 0 ? '0' : done ? '8' : Math.max(1, Math.min(8, completed + 1))}
              </span>
              <span style={{fontFamily: MONO, fontSize: 44, fontWeight: 800, color: COLORS.dim}}>/ 8</span>
            </div>
          </div>
          <div style={{textAlign: 'right'}}>
            <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: 2, color: COLORS.muted, fontWeight: 700}}>TRAINING LOSS</div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 60,
                fontWeight: 900,
                color: loss < 0.15 ? COLORS.teal : COLORS.amber,
                lineHeight: 1.05,
                marginTop: 4,
              }}
            >
              {loss.toFixed(2)}
            </div>
            <div style={{fontSize: 16, color: COLORS.muted, marginTop: 4}}>turun tiap epoch</div>
          </div>
        </div>

        {/* Segmen epoch */}
        <div style={{marginTop: 26, display: 'flex', gap: 9}}>
          {Array.from({length: 8}).map((_, i) => {
            const seg = clamp01(raw * 8 - i);
            return (
              <div key={i} style={{flex: 1, height: 52, borderRadius: 12, position: 'relative', background: 'rgba(148,180,214,0.09)', border: '1px solid rgba(148,180,214,0.16)', overflow: 'hidden'}}>
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    bottom: 0,
                    width: '100%',
                    height: `${seg * 100}%`,
                    background: seg >= 1 ? `linear-gradient(180deg, ${COLORS.teal}, ${COLORS.tealDark})` : `linear-gradient(180deg, ${COLORS.amber}, ${COLORS.amber}88)`,
                    opacity: seg > 0 ? 1 : 0,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: MONO,
                    fontSize: 16,
                    fontWeight: 800,
                    color: seg > 0.55 ? '#06131F' : COLORS.dim,
                  }}
                >
                  {i + 1}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{marginTop: 12, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 14, color: COLORS.muted}}>
          <span>epoch 1</span>
          <span style={{color: done ? COLORS.teal : COLORS.dim, fontWeight: 800}}>
            {done ? '✓ 8 / 8 selesai' : raw > 0 ? 'sedang melatih…' : 'menunggu mulai'}
          </span>
          <span>epoch 8</span>
        </div>

        {/* Ringkasan hyperparameter */}
        <div style={{marginTop: 26, borderTop: '1px solid rgba(148,180,214,0.18)', paddingTop: 22, display: 'flex', gap: 12}}>
          {[
            {label: 'Data latih', value: '948 citra', color: COLORS.teal, at: l5.startFrame + 96},
            {label: 'Epoch', value: '8', color: COLORS.amber, at: l5.startFrame + 152},
            {label: 'Batch', value: '16', color: COLORS.amber, at: l5.startFrame + 178},
            {label: 'Backbone', value: 'YOLOv8n-cls', color: COLORS.blue, at: l5.startFrame + 40},
          ].map((item) => {
            const p = spring({frame: frame - item.at, fps, config: {damping: 15, mass: 0.6, stiffness: 125}});
            return (
              <div
                key={item.label}
                style={{
                  flex: 1,
                  padding: '12px 14px',
                  borderRadius: 13,
                  background: `${item.color}0F`,
                  border: `1px solid ${item.color}44`,
                  opacity: 0.35 + 0.65 * p,
                  transform: `translateY(${(1 - p) * 12}px)`,
                }}
              >
                <div style={{fontFamily: MONO, fontSize: 12, letterSpacing: 1.6, color: COLORS.muted, fontWeight: 700}}>{item.label.toUpperCase()}</div>
                <div style={{fontFamily: MONO, fontSize: 25, fontWeight: 900, color: item.color, marginTop: 4}}>{item.value}</div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: 'absolute',
            left: 34,
            right: 34,
            bottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 16,
            color: COLORS.muted,
          }}
        >
          <span>Semua lapisan ikut dilatih pada data multi-skenario.</span>
          <span style={{fontFamily: MONO, color: COLORS.teal, fontWeight: 800, opacity: batchP * clamp01((frame - (l5.startFrame + 220)) / 10)}}>
            → siap dievaluasi
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- TAHAP 3: Dua jalur ---------------- */

const FlowBox: React.FC<{title: string; sub: string; color: string; width: number; opacity?: number}> = ({title, sub, color, width, opacity = 1}) => (
  <div
    style={{
      width,
      padding: '14px 12px',
      borderRadius: 14,
      background: `${color}12`,
      border: `1.5px solid ${color}66`,
      textAlign: 'center',
      boxSizing: 'border-box',
      opacity,
    }}
  >
    <div style={{fontSize: 22, fontWeight: 800, color: COLORS.text, lineHeight: 1.15}}>{title}</div>
    <div style={{marginTop: 4, fontFamily: MONO, fontSize: 13, color, fontWeight: 700, letterSpacing: 0.6}}>{sub}</div>
  </div>
);

const MiniArrow: React.FC<{color: string; width?: number}> = ({color, width = 30}) => (
  <svg width={width} height={20} viewBox="0 0 30 20" style={{flexShrink: 0}}>
    <path d="M2 10 H24 M17 4 L25 10 L17 16" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const StageSplit: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const start = C_FROM;
  const cardAIn = spring({frame: frame - (start + 2), fps, config: {damping: 16, mass: 0.75, stiffness: 110}});
  const cardBAt = l7.startFrame - 6;
  const cardBIn = spring({frame: frame - cardBAt, fps, config: {damping: 16, mass: 0.75, stiffness: 110}});
  const branchP = clamp01((frame - (start + 6)) / 26);
  const badgeA = clamp01((frame - l6.startFrame) / 10);
  const lineDash = (frame * 2.2) % 40;

  return (
    <AbsoluteFill>
      {/* Node atas + cabang SVG */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 190,
          display: 'flex',
          justifyContent: 'center',
          opacity: branchP,
          zIndex: 5,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 22px',
            borderRadius: 999,
            background: 'rgba(10,19,33,0.92)',
            border: '1.5px solid rgba(148,180,214,0.4)',
            fontFamily: MONO,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: 1.6,
            color: COLORS.text,
          }}
        >
          <span style={{color: COLORS.amber}}>◎</span>
          EMBEDDING / CIRI VISUAL YOLO
        </div>
      </div>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4}}>
        <path
          d="M 960 240 C 960 272 510 258 510 292"
          fill="none"
          stroke={COLORS.teal}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="10 10"
          strokeDashoffset={-lineDash}
          opacity={branchP}
        />
        <path
          d="M 960 240 C 960 272 1410 258 1410 292"
          fill="none"
          stroke={COLORS.amber}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="10 10"
          strokeDashoffset={-lineDash}
          opacity={branchP * (0.3 + 0.7 * clamp01((frame - cardBAt) / 10))}
        />
      </svg>

      {/* KARTU A — Pure YOLO v2 */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 292,
          width: 886,
          height: 580,
          ...glass,
          padding: '26px 30px',
          boxSizing: 'border-box',
          background: 'rgba(9, 25, 32, 0.92)',
          border: `2px solid ${COLORS.teal}`,
          boxShadow: `0 26px 70px rgba(0,0,0,0.45), 0 0 ${26 + 18 * Math.sin(frame * 0.12)}px rgba(37,194,174,0.22)`,
          opacity: Math.min(1, cardAIn * 1.4),
          transform: `translateY(${(1 - cardAIn) * 34}px) scale(${0.95 + 0.05 * cardAIn})`,
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', right: 18, top: -44, fontFamily: MONO, fontSize: 210, fontWeight: 900, color: COLORS.teal, opacity: 0.08, lineHeight: 1}}>
          v2
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{padding: '7px 15px', borderRadius: 10, background: COLORS.teal, color: '#04211D', fontFamily: MONO, fontSize: 16, fontWeight: 900, letterSpacing: 1.6}}>
              JALUR A
            </div>
            <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: 1.6, color: COLORS.teal, fontWeight: 700}}>END-TO-END CLASSIFIER</div>
          </div>
          <div
            style={{
              padding: '8px 15px',
              borderRadius: 999,
              border: `2px solid ${COLORS.amber}`,
              background: `${COLORS.amber}18`,
              color: COLORS.amber,
              fontWeight: 900,
              fontSize: 16,
              letterSpacing: 1.2,
              opacity: 0.25 + 0.75 * badgeA,
              transform: `scale(${0.92 + 0.08 * badgeA})`,
            }}
          >
            ★ HASIL FINE-TUNE
          </div>
        </div>

        <div style={{fontSize: 72, fontWeight: 900, letterSpacing: 0.5, color: COLORS.text, marginTop: 18, lineHeight: 1.02}}>
          Pure YOLO v2
        </div>
        <div style={{fontSize: 23, color: COLORS.muted, marginTop: 6, fontWeight: 600}}>
          Satu model belajar langsung dari data multi-skenario.
        </div>

        {/* Alur A */}
        <div style={{marginTop: 34, display: 'flex', alignItems: 'center', gap: 10}}>
          <FlowBox title="Input" sub="224 × 224" color={COLORS.blue} width={200} />
          <MiniArrow color={COLORS.teal} />
          <FlowBox title="YOLOv8n-cls" sub="FINE-TUNE SEMUA LAPISAN" color={COLORS.teal} width={278} />
          <MiniArrow color={COLORS.teal} />
          <FlowBox title="Softmax" sub="2 KELAS" color={COLORS.teal} width={180} />
        </div>
        <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{fontFamily: MONO, fontSize: 15, fontWeight: 800, color: COLORS.muted, letterSpacing: 1.4}}>OUTPUT</div>
          <div style={{display: 'flex', gap: 10}}>
            <div style={{padding: '8px 16px', borderRadius: 10, background: `${COLORS.teal}1C`, border: `1.5px solid ${COLORS.teal}77`, color: COLORS.teal, fontSize: 21, fontWeight: 800}}>
              RAPI
            </div>
            <div style={{padding: '8px 16px', borderRadius: 10, background: `${COLORS.coral}1C`, border: `1.5px solid ${COLORS.coral}77`, color: COLORS.coral, fontSize: 21, fontWeight: 800}}>
              BERANTAKAN
            </div>
          </div>
        </div>

        <div style={{position: 'absolute', left: 30, right: 30, bottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 16, borderTop: '1px solid rgba(148,180,214,0.16)'}}>
          <div style={{display: 'flex', gap: 9}}>
            <Pill color={COLORS.teal} size="sm">948 citra</Pill>
            <Pill color={COLORS.teal} size="sm">8 epoch</Pill>
            <Pill color={COLORS.teal} size="sm">batch 16</Pill>
          </div>
          <div style={{fontFamily: MONO, fontSize: 14, color: COLORS.teal, fontWeight: 800, opacity: badgeA}}>✓ model final</div>
        </div>
      </div>

      {/* KARTU B — Model 2.1 ML */}
      {frame < cardBAt ? (
        <div
          style={{
            position: 'absolute',
            left: 970,
            top: 292,
            width: 886,
            height: 580,
            borderRadius: 20,
            border: '2px dashed rgba(148,180,214,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 10,
            color: COLORS.dim,
          }}
        >
          <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: 2.4, fontWeight: 700}}>JALUR B</div>
          <div style={{fontSize: 24, fontWeight: 600}}>Pembanding…</div>
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            left: 970,
            top: 292,
            width: 886,
            height: 580,
            ...glass,
            padding: '26px 30px',
            boxSizing: 'border-box',
            background: 'rgba(28, 22, 12, 0.72)',
            border: `2px solid ${COLORS.amber}`,
            boxShadow: `0 26px 70px rgba(0,0,0,0.45), 0 0 28px rgba(245,185,66,0.18)`,
            opacity: Math.min(1, cardBIn * 1.4),
            transform: `translateY(${(1 - cardBIn) * 34}px) scale(${0.95 + 0.05 * cardBIn})`,
            overflow: 'hidden',
          }}
        >
          <div style={{position: 'absolute', right: 18, top: -44, fontFamily: MONO, fontSize: 210, fontWeight: 900, color: COLORS.amber, opacity: 0.08, lineHeight: 1}}>
            2.1
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <div style={{padding: '7px 15px', borderRadius: 10, background: COLORS.amber, color: '#2A1703', fontFamily: MONO, fontSize: 16, fontWeight: 900, letterSpacing: 1.6}}>
                JALUR B
              </div>
              <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: 1.6, color: COLORS.amber, fontWeight: 700}}>EMBEDDING + SVM</div>
            </div>
            <div style={{padding: '8px 15px', borderRadius: 999, border: '1.5px solid rgba(148,180,214,0.3)', color: COLORS.muted, fontWeight: 800, fontSize: 16, letterSpacing: 1.2}}>
              PEMBANDING
            </div>
          </div>

          <div style={{fontSize: 72, fontWeight: 900, letterSpacing: 0.5, color: COLORS.text, marginTop: 18, lineHeight: 1.02}}>
            Model 2.1 ML
          </div>
          <div style={{fontSize: 23, color: COLORS.muted, marginTop: 6, fontWeight: 600}}>
            Embedding YOLO + SVM RBF
          </div>

          {/* Alur B */}
          <div style={{marginTop: 34, display: 'flex', alignItems: 'center', gap: 9}}>
            <FlowBox title="Input" sub="224 × 224" color={COLORS.blue} width={168} />
            <MiniArrow color={COLORS.amber} width={24} />
            <FlowBox title="Embedding YOLO" sub="CIRI VISUAL" color={COLORS.amber} width={238} />
            <MiniArrow color={COLORS.amber} width={24} />
            <FlowBox title="SVM RBF" sub="C = 5.0" color={COLORS.amber} width={190} />
          </div>
          <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{fontFamily: MONO, fontSize: 15, fontWeight: 800, color: COLORS.muted, letterSpacing: 1.4}}>OUTPUT</div>
            <div style={{display: 'flex', gap: 10}}>
              <div style={{padding: '8px 16px', borderRadius: 10, background: `${COLORS.teal}1C`, border: `1.5px solid ${COLORS.teal}77`, color: COLORS.teal, fontSize: 21, fontWeight: 800}}>
                RAPI
              </div>
              <div style={{padding: '8px 16px', borderRadius: 10, background: `${COLORS.coral}1C`, border: `1.5px solid ${COLORS.coral}77`, color: COLORS.coral, fontSize: 21, fontWeight: 800}}>
                BERANTAKAN
              </div>
            </div>
          </div>

          <div style={{position: 'absolute', left: 30, right: 30, bottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 16, borderTop: '1px solid rgba(148,180,214,0.16)'}}>
            <div style={{display: 'flex', gap: 9}}>
              <Pill color={COLORS.amber} size="sm">Embedding YOLO</Pill>
              <Pill color={COLORS.amber} size="sm">SVM RBF</Pill>
              <Pill color={COLORS.amber} size="sm">C = 5.0</Pill>
            </div>
            <div style={{fontFamily: MONO, fontSize: 14, color: COLORS.amber, fontWeight: 800}}>pembanding</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- TAHAP 4: Pertanyaan transisi ---------------- */

const StageQuestion: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - D_FROM;
  const l1p = easeOut(clamp01((local - 2) / 14));
  const l2p = easeOut(clamp01((local - 12) / 16));
  const chipBase = l8.startFrame + 8;
  const tags = [
    {label: 'Asli', color: COLORS.teal},
    {label: 'Low-res', color: COLORS.blue},
    {label: 'ESP32', color: COLORS.amber},
    {label: 'Malam', color: '#B48CFF'},
    {label: 'ESP32 Malam', color: COLORS.coral},
  ];
  const pulse = 0.5 + 0.5 * Math.sin(local / 4.5);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 30}}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: 470,
            width: 420 + i * 280 + pulse * 18,
            height: 420 + i * 280 + pulse * 18,
            borderRadius: '50%',
            border: '1.5px solid rgba(37,194,174,0.16)',
            transform: 'translateY(-50%)',
            opacity: 0.9 - i * 0.25,
          }}
        />
      ))}
      <div
        style={{
          fontFamily: MONO,
          fontSize: 20,
          letterSpacing: 6,
          color: COLORS.teal,
          fontWeight: 800,
          opacity: l1p,
          transform: `translateY(${(1 - l1p) * 16}px)`,
        }}
      >
        SEKARANG
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 88,
          fontWeight: 900,
          letterSpacing: 0.5,
          color: COLORS.text,
          textAlign: 'center',
          lineHeight: 1.1,
          opacity: l1p,
          transform: `translateY(${(1 - l1p) * 26}px)`,
          textShadow: '0 16px 50px rgba(0,0,0,0.6)',
        }}
      >
        apakah ini benar-benar
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 96,
          fontWeight: 900,
          letterSpacing: 0.5,
          textAlign: 'center',
          lineHeight: 1.12,
          opacity: l2p,
          transform: `translateY(${(1 - l2p) * 26}px)`,
          color: COLORS.amber,
          textShadow: '0 16px 50px rgba(0,0,0,0.6), 0 0 46px rgba(245,185,66,0.25)',
        }}
      >
        bikin modelnya lebih tahan?
      </div>

      <div style={{marginTop: 44, display: 'flex', gap: 12, alignItems: 'center', opacity: l2p}}>
        {tags.map((tag, i) => {
          const p = spring({frame: frame - (chipBase + i * 5), fps: 30, config: {damping: 14, mass: 0.6, stiffness: 130}});
          return (
            <div
              key={tag.label}
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                background: `${tag.color}16`,
                border: `1.5px solid ${tag.color}77`,
                color: tag.color,
                fontSize: 23,
                fontWeight: 800,
                letterSpacing: 0.6,
                opacity: p,
                transform: `translateY(${(1 - p) * 14}px) scale(${0.9 + 0.1 * p})`,
              }}
            >
              {tag.label}
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 34,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          opacity: clamp01((frame - (l8.startFrame + 34)) / 12),
        }}
      >
        <div style={{fontSize: 23, color: COLORS.muted, fontWeight: 600}}>Uji di lima kondisi nyata</div>
        <div style={{width: 54, height: 2, background: COLORS.teal, borderRadius: 99}} />
        <div style={{padding: '9px 20px', borderRadius: 999, background: COLORS.teal, color: '#04211D', fontSize: 23, fontWeight: 900, letterSpacing: 1.2}}>
          BENCHMARK →
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Scene ---------------- */

export const S06Arsitektur: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const endFade = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const aWin = win(frame, -100, B_FROM + 10, 10);
  const bWin = win(frame, B_FROM, C_FROM + 10, 10);
  const cWin = win(frame, C_FROM, D_FROM + 10, 10);
  const dWin = win(frame, D_FROM, 99999, 10);

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <GridBg tone="dark" glowX="62%" glowY="30%">
        {aWin > 0 && (
          <AbsoluteFill style={{opacity: aWin}}>
            <StagePipeline frame={frame} fps={fps} />
          </AbsoluteFill>
        )}
        {bWin > 0 && (
          <AbsoluteFill style={{opacity: bWin}}>
            <StageFinetune frame={frame} fps={fps} />
          </AbsoluteFill>
        )}
        {cWin > 0 && (
          <AbsoluteFill style={{opacity: cWin}}>
            <StageSplit frame={frame} fps={fps} />
          </AbsoluteFill>
        )}
        {dWin > 0 && (
          <AbsoluteFill style={{opacity: dWin}}>
            <StageQuestion frame={frame} />
          </AbsoluteFill>
        )}
        <RielHeader />
      </GridBg>

      <TopChrome section="ARSITEKTUR YOLO" index="06" accent={COLORS.teal} frame={frame} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <Caption sceneId="S06" frame={frame} />

      {/* SFX transisi & penanda */}
      {[
        {at: B_FROM - 4, file: 'whoosh.wav', vol: 0.3, dur: 24},
        {at: l4.startFrame + 36, file: 'pop.wav', vol: 0.26, dur: 10},
        {at: l5.startFrame + 82, file: 'ui_tick.wav', vol: 0.3, dur: 8},
        {at: l5.startFrame + 230, file: 'success.wav', vol: 0.24, dur: 34},
        {at: C_FROM - 4, file: 'whoosh.wav', vol: 0.3, dur: 24},
        {at: l6.startFrame, file: 'ding.wav', vol: 0.26, dur: 36},
        {at: l7.startFrame - 6, file: 'pop.wav', vol: 0.3, dur: 12},
        {at: D_FROM - 4, file: 'riser.wav', vol: 0.24, dur: 32},
        {at: l8.startFrame + 8, file: 'whoosh.wav', vol: 0.26, dur: 24},
      ].map((item, i) => (
        <Sequence key={`s06-sfx-${i}`} from={item.at} durationInFrames={item.dur}>
          
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
