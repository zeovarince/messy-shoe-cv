import type {CSSProperties} from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VO_SCENES} from '../data/voTimings';
import {COLORS, FONT, MONO, clamp01, easeOut} from '../theme';
import {Caption, GridBg, TopChrome, glass} from '../components/ui';

const S = VO_SCENES.S07;
const l2 = S.lineById.s07_l2;
const l3 = S.lineById.s07_l3;
const l4 = S.lineById.s07_l4;
const l5 = S.lineById.s07_l5;
const l6 = S.lineById.s07_l6;
const l7 = S.lineById.s07_l7;

/* ---------------- Data benchmark (jangan diubah) ---------------- */

type ModelKey = 'v1' | 'm20' | 'm21' | 'v2';

const MODEL_GROUPS_ORDER: ModelKey[] = ['v1', 'm20', 'm21', 'v2'];

const MODELS: Record<
  ModelKey,
  {
    name: string;
    short: string;
    color: string;
    values: number[];
    labels: string[];
    avg: number;
    avgLabel: string;
    old?: boolean;
  }
> = {
  v1: {
    name: 'Pure YOLO v1',
    short: 'Pure YOLO v1 (lama)',
    color: COLORS.coral,
    values: [100, 91.67, 58.33, 50.0, 44.44],
    labels: ['100', '91,67', '58,33', '50', '44,44'],
    avg: 68.89,
    avgLabel: '68,89%',
    old: true,
  },
  m20: {
    name: 'Model 2.0 ML',
    short: 'Model 2.0 ML (lama)',
    color: '#F08A3C',
    values: [100, 86.11, 52.78, 52.78, 47.22],
    labels: ['100', '86,11', '52,78', '52,78', '47,22'],
    avg: 67.78,
    avgLabel: '67,78%',
    old: true,
  },
  m21: {
    name: 'Model 2.1 ML',
    short: 'Model 2.1 ML',
    color: COLORS.amber,
    values: [100, 100, 100, 91.67, 83.33],
    labels: ['100', '100', '100', '91,67', '83,33'],
    avg: 95.0,
    avgLabel: '95,00%',
  },
  v2: {
    name: 'Pure YOLO v2',
    short: 'Pure YOLO v2',
    color: COLORS.teal,
    values: [100, 100, 100, 100, 97.22],
    labels: ['100', '100', '100', '100', '97,22'],
    avg: 99.44,
    avgLabel: '99,44%',
  },
};

const CONDITIONS_AXIS = [
  {name: 'Asli', sub: 'val_orig'},
  {name: 'Low-res', sub: 'val_lowres'},
  {name: 'ESP32', sub: 'val_esp32'},
  {name: 'Malam', sub: 'val_night'},
  {name: 'ESP32 Malam', sub: 'val_esp32_night'},
];

/* ---------------- Geometri chart ---------------- */

const PANEL = {left: 48, top: 176, width: 1464, height: 792};
const SIDEBAR = {left: 1528, top: 176, width: 344, height: 792};
const PLOT_LEFT = 140;
const PLOT_RIGHT = 1476;
const PLOT_TOP = 168;
const BASE = 680;
const PLOT_H = BASE - PLOT_TOP;
const GROUP_W = (PLOT_RIGHT - PLOT_LEFT) / 5;
const BAR_W = 36;
const BAR_GAP = 9;

const groupCenter = (g: number): number => PLOT_LEFT + GROUP_W * (g + 0.5);
const barX = (g: number, i: number): number => groupCenter(g) - (4 * BAR_W + 3 * BAR_GAP) / 2 + i * (BAR_W + BAR_GAP);

const sideWin = (frame: number, from: number, to: number, fade = 10): number => {
  if (frame < from || frame >= to) return 0;
  return Math.min(clamp01((frame - from) / fade), clamp01((to - frame) / fade));
};

/* ---------------- Ring highlight ---------------- */

const BarRing: React.FC<{
  g: number;
  i: number;
  model: ModelKey;
  color: string;
  strength: number;
  frame: number;
}> = ({g, i, model, color, strength, frame}) => {
  if (strength <= 0) return null;
  const value = MODELS[model].values[g];
  const h = (value / 100) * PLOT_H;
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.32);
  return (
    <div
      style={{
        position: 'absolute',
        left: barX(g, i) - 7 - 3 * pulse,
        top: BASE - h - 27 - 3 * pulse,
        width: BAR_W + 14 + 6 * pulse,
        height: h + 36 + 6 * pulse,
        borderRadius: 13,
        border: `2.5px solid ${color}`,
        boxShadow: `0 0 ${14 + 14 * pulse}px ${color}88, inset 0 0 14px ${color}22`,
        opacity: strength * (0.7 + 0.3 * pulse),
        zIndex: 6,
        pointerEvents: 'none',
      }}
    />
  );
};

/* ---------------- Chart ---------------- */

const ChartPanel: React.FC<{frame: number}> = ({frame}) => {
  const oldBad = (model: ModelKey, g: number): boolean =>
    Boolean(MODELS[model].old) && MODELS[model].values[g] < 70;

  const growOf = (model: ModelKey, g: number): number => {
    switch (model) {
      case 'v1':
        return easeOut(clamp01((frame - (62 + g * 8)) / 34));
      case 'm20':
        return easeOut(clamp01((frame - (66 + g * 8)) / 34));
      case 'm21':
        return g === 0
          ? easeOut(clamp01((frame - 70) / 30))
          : easeOut(clamp01((frame - (952 + (g - 1) * 6)) / 32));
      case 'v2':
        return g === 0
          ? easeOut(clamp01((frame - 68) / 30))
          : g === 4
            ? easeOut(clamp01((frame - 820) / 38))
            : easeOut(clamp01((frame - (676 + (g - 1) * 8)) / 32));
      default:
        return 0;
    }
  };

  // Band kondisi aktif di sumbu X
  const bandCoral = (from: number, to: number): number => sideWin(frame, from, to, 12);
  const bandTeal = (g: number): number => (g === 4 ? clamp01((frame - 822) / 14) : 0);

  // Ring highlight mengikuti narasi
  const ringV1Esp32 = sideWin(frame, l4.startFrame + 2, l4.startFrame + 92, 8);
  const ringV1Esp32Malam = sideWin(frame, l4.startFrame + 88, l4.endFrame + 6, 8);
  const ringM20Esp32Malam = sideWin(frame, l5.startFrame, l5.endFrame + 6, 8);
  const ringV2Esp32Malam = clamp01((frame - 858) / 10);

  // Badge status mengikuti narasi
  let status: {key: string; text: string; color: string; at: number};
  if (frame < l3.startFrame + 6) {
    status = {key: 's1', text: 'Semua model 100% di foto asli', color: COLORS.teal, at: l2.startFrame - 2};
  } else if (frame < l4.startFrame) {
    status = {key: 's2', text: 'Model lama jatuh di ESP32, Malam & ESP32 Malam', color: COLORS.coral, at: l3.startFrame + 6};
  } else if (frame < l5.startFrame) {
    status = {key: 's3', text: 'Pure YOLO v1: 58,33% · 44,44%', color: COLORS.coral, at: l4.startFrame};
  } else if (frame < l6.startFrame) {
    status = {key: 's4', text: 'Model 2.0 ML: 47,22%', color: '#F08A3C', at: l5.startFrame};
  } else if (frame < l7.startFrame) {
    status = {key: 's5', text: 'Pure YOLO v2: 4× 100% + 97,22%', color: COLORS.teal, at: l6.startFrame};
  } else {
    status = {key: 's6', text: 'Model 2.1 ML naik ke rata-rata 95,00%', color: COLORS.amber, at: l7.startFrame};
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: PANEL.left,
        top: PANEL.top,
        width: PANEL.width,
        height: PANEL.height,
        ...glass,
        boxSizing: 'border-box',
        overflow: 'hidden',
        background: 'rgba(10, 19, 33, 0.9)',
      }}
    >
      {/* Header chart */}
      <div style={{position: 'absolute', left: 28, top: 20}}>
        <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.6, color: COLORS.teal, fontWeight: 800}}>
          AKURASI PER KONDISI UJI
        </div>
        <div style={{fontSize: 28, fontWeight: 900, color: COLORS.text, marginTop: 4, letterSpacing: 0.2}}>
          Akurasi 4 model di 5 kondisi
        </div>
      </div>
      <div
        key={status.key}
        style={{
          position: 'absolute',
          right: 28,
          top: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '9px 16px',
          borderRadius: 999,
          background: `${status.color}16`,
          border: `1.5px solid ${status.color}66`,
          color: status.color,
          fontSize: 17,
          fontWeight: 800,
          letterSpacing: 0.3,
          whiteSpace: 'nowrap',
          opacity: clamp01((frame - status.at + 2) / 8),
        }}
      >
        <span style={{width: 9, height: 9, borderRadius: '50%', background: status.color, boxShadow: `0 0 10px ${status.color}`}} />
        {status.text}
      </div>

      {/* Legend */}
      <div style={{position: 'absolute', left: 28, top: 100, display: 'flex', gap: 24, alignItems: 'center'}}>
        {MODEL_GROUPS_ORDER.map((key) => {
          const m = MODELS[key];
          return (
            <div key={key} style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  background: m.color,
                  opacity: m.old ? 0.85 : 1,
                  boxShadow: m.old ? undefined : `0 0 10px ${m.color}77`,
                }}
              />
              <span style={{fontSize: 16, fontWeight: m.old ? 600 : 700, color: m.old ? COLORS.muted : COLORS.text}}>
                {m.short}
              </span>
            </div>
          );
        })}
      </div>

      {/* Label sumbu Y */}
      <div
        style={{
          position: 'absolute',
          left: 26,
          top: 124,
          width: 108,
          textAlign: 'right',
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: 1.4,
          color: COLORS.dim,
          fontWeight: 700,
          whiteSpace: 'nowrap',
        }}
      >
        AKURASI (%)
      </div>
      {[0, 20, 40, 60, 80, 100].map((pct) => {
        const y = BASE - (pct / 100) * PLOT_H;
        return (
          <div key={pct}>
            <div
              style={{
                position: 'absolute',
                left: 100,
                top: y - 9,
                width: 34,
                textAlign: 'right',
                fontFamily: MONO,
                fontSize: 13,
                fontWeight: 700,
                color: pct === 0 ? COLORS.muted : COLORS.dim,
              }}
            >
              {pct}%
            </div>
            <div
              style={{
                position: 'absolute',
                left: PLOT_LEFT,
                top: y,
                width: PLOT_RIGHT - PLOT_LEFT,
                height: 1,
                background:
                  pct === 0
                    ? 'rgba(148,180,214,0.42)'
                    : pct === 70
                      ? 'transparent'
                      : `rgba(148,180,214,${pct === 100 ? 0.18 : 0.1})`,
              }}
            />
          </div>
        );
      })}
      {/* Garis ambang 70% */}
      <div
        style={{
          position: 'absolute',
          left: PLOT_LEFT,
          top: BASE - 0.7 * PLOT_H,
          width: PLOT_RIGHT - PLOT_LEFT,
          borderTop: '1.5px dashed rgba(255,107,94,0.3)',
          opacity: clamp01((frame - 150) / 14),
        }}
      />

      {/* Pemisah grup */}
      {[1, 2, 3, 4].map((g) => (
        <div
          key={`sep-${g}`}
          style={{
            position: 'absolute',
            left: PLOT_LEFT + GROUP_W * g,
            top: PLOT_TOP - 6,
            width: 1,
            height: PLOT_H + 10,
            background: 'rgba(148,180,214,0.07)',
          }}
        />
      ))}

      {/* Band kondisi aktif */}
      {CONDITIONS_AXIS.map((_, g) => {
        let opacity = 0;
        let color = COLORS.coral;
        if (g === 2) opacity = bandCoral(l3.startFrame + 8, l4.endFrame + 8);
        if (g === 3) opacity = bandCoral(l3.startFrame + 8, l3.endFrame + 10);
        if (g === 4) {
          const coral = bandCoral(l3.startFrame + 8, l6.startFrame + 4);
          const teal = bandTeal(4);
          if (teal > 0) {
            color = COLORS.teal;
            opacity = Math.max(coral, teal);
          } else {
            opacity = coral;
          }
        }
        if (opacity <= 0) return null;
        return (
          <div
            key={`band-${g}`}
            style={{
              position: 'absolute',
              left: groupCenter(g) - 100,
              top: PLOT_TOP - 8,
              width: 200,
              height: PLOT_H + 16,
              borderRadius: 16,
              background: `${color}0D`,
              border: `1.5px solid ${color}${frame >= l6.startFrame && g === 4 ? '66' : '33'}`,
              opacity,
            }}
          />
        );
      })}

      {/* Bars */}
      {CONDITIONS_AXIS.map((_, g) =>
        MODEL_GROUPS_ORDER.map((model, i) => {
          const m = MODELS[model];
          const value = m.values[g];
          const grow = growOf(model, g);
          if (grow <= 0.001) return null;
          const h = (value / 100) * PLOT_H * grow;
          const bad = oldBad(model, g) && frame >= l3.startFrame - 6;
          const pulse = bad ? 0.5 + 0.5 * Math.sin((frame - l3.startFrame) * 0.34 + g * 0.7 + i * 0.4) : 0;
          const x = barX(g, i);
          const labelP = clamp01((grow - 0.55) / 0.3);
          const isOld = Boolean(m.old);
          const dimOld = isOld && bad ? 0.78 : 1;

          const barStyle: CSSProperties = {
            position: 'absolute',
            left: x,
            top: BASE - h,
            width: BAR_W,
            height: h,
            borderRadius: '8px 8px 3px 3px',
            background: `linear-gradient(180deg, ${m.color} 0%, ${m.color}C8 100%)`,
            opacity: dimOld,
            boxShadow: bad
              ? `0 0 ${8 + 16 * pulse}px rgba(255,107,94,${0.2 + 0.35 * pulse})`
              : isOld
                ? '0 4px 14px rgba(0,0,0,0.3)'
                : `0 0 18px ${m.color}44`,
            borderTop: '2px solid rgba(255,255,255,0.28)',
            boxSizing: 'border-box',
          };

          const labelColor = bad ? COLORS.coral : value >= 99 ? COLORS.text : m.color;

          return (
            <div key={`bar-${model}-${g}`}>
              <div style={barStyle} />
              <div
                style={{
                  position: 'absolute',
                  left: x - 12,
                  top: BASE - h - 22,
                  width: BAR_W + 24,
                  textAlign: 'center',
                  fontFamily: MONO,
                  fontSize: 13.5,
                  fontWeight: 800,
                  letterSpacing: -0.6,
                  color: labelColor,
                  opacity: labelP,
                  transform: `translateY(${(1 - labelP) * 6}px)`,
                  whiteSpace: 'nowrap',
                  textShadow: bad ? `0 0 10px ${COLORS.coral}66` : undefined,
                  zIndex: 4,
                }}
              >
                {m.labels[g]}
              </div>
            </div>
          );
        }),
      )}

      {/* Ring highlight */}
      <BarRing g={2} i={0} model="v1" color={COLORS.coral} strength={ringV1Esp32} frame={frame} />
      <BarRing g={4} i={0} model="v1" color={COLORS.coral} strength={ringV1Esp32Malam} frame={frame} />
      <BarRing g={4} i={1} model="m20" color="#F08A3C" strength={ringM20Esp32Malam} frame={frame} />
      <BarRing g={4} i={3} model="v2" color={COLORS.teal} strength={ringV2Esp32Malam} frame={frame} />

      {/* Callout khusus v2 ESP32 Malam */}
      {frame >= 858 && (
        <div
          style={{
            position: 'absolute',
            left: groupCenter(4) - 96,
            top: BASE - 0.9722 * PLOT_H - 66,
            width: 192,
            textAlign: 'center',
            fontFamily: MONO,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: COLORS.teal,
            opacity: clamp01((frame - 862) / 10),
            zIndex: 7,
            whiteSpace: 'nowrap',
          }}
        >
          97,22% · tetap tinggi
        </div>
      )}

      {/* Label kondisi (sumbu X) */}
      {CONDITIONS_AXIS.map((cond, g) => {
        const active =
          g === 2
            ? sideWin(frame, l3.startFrame + 8, l4.endFrame + 8, 12)
            : g === 3
              ? sideWin(frame, l3.startFrame + 8, l3.endFrame + 10, 12)
              : g === 4
                ? Math.max(sideWin(frame, l3.startFrame + 8, l6.startFrame + 4, 12), clamp01((frame - 822) / 14))
                : 0;
        const color = g === 4 && frame >= l6.startFrame ? COLORS.teal : COLORS.coral;
        return (
          <div
            key={`label-${g}`}
            style={{
              position: 'absolute',
              left: groupCenter(g) - 128,
              top: BASE + 12,
              width: 256,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: active > 0.2 ? color : COLORS.text,
                letterSpacing: 0.2,
                lineHeight: 1.2,
              }}
            >
              {cond.name}
            </div>
            <div style={{fontFamily: MONO, fontSize: 12, color: COLORS.dim, marginTop: 4, letterSpacing: 0.4}}>
              {cond.sub}
            </div>
          </div>
        );
      })}

      {/* Footer panel */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          right: 28,
          bottom: 14,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 12,
          borderTop: '1px solid rgba(148,180,214,0.12)',
          fontFamily: MONO,
          fontSize: 13,
          color: COLORS.muted,
        }}
      >
        <span>
          Sumber: <span style={{color: COLORS.text}}>benchmark_summary.csv</span>
        </span>
        <span style={{color: COLORS.dim}}>5 kondisi × 36 citra uji · akurasi (%)</span>
      </div>
    </div>
  );
};

/* ---------------- Sidebar ringkasan ---------------- */

type SummaryRow = {
  rank: number;
  model: ModelKey;
  at: number;
  dur: number;
};

const SUMMARY_ROWS: SummaryRow[] = [
  {rank: 1, model: 'v2', at: 888, dur: 28},
  {rank: 2, model: 'm21', at: 988, dur: 26},
  {rank: 3, model: 'v1', at: 146, dur: 30},
  {rank: 4, model: 'm20', at: 156, dur: 30},
];

const SummarySidebar: React.FC<{frame: number}> = ({frame}) => {
  const gapP = easeOut(clamp01((frame - 934) / 16));
  const gapValue = 31.66 * easeOut(clamp01((frame - 938) / 22));

  return (
    <div
      style={{
        position: 'absolute',
        left: SIDEBAR.left,
        top: SIDEBAR.top,
        width: SIDEBAR.width,
        height: SIDEBAR.height,
        ...glass,
        boxSizing: 'border-box',
        overflow: 'hidden',
        background: 'rgba(10, 19, 33, 0.9)',
      }}
    >
      <div style={{position: 'absolute', left: 24, top: 22, right: 24}}>
        <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.2, color: COLORS.amber, fontWeight: 800}}>
          RATA-RATA 5 KONDISI
        </div>
        <div style={{fontSize: 25, fontWeight: 900, color: COLORS.text, marginTop: 4, letterSpacing: 0.2}}>
          Peringkat model
        </div>
      </div>

      {/* Rows */}
      {SUMMARY_ROWS.map((row, idx) => {
        const m = MODELS[row.model];
        const top = 92 + idx * 122;
        const revealed = frame >= row.at;
        const p = clamp01((frame - row.at) / 10);
        const grow = easeOut(clamp01((frame - row.at) / row.dur));
        const value = m.avg * grow;
        const valueLabel = value.toFixed(2).replace('.', ',');
        const isTop = row.rank === 1;
        const color = m.color;

        if (!revealed) {
          return (
            <div
              key={row.model}
              style={{
                position: 'absolute',
                left: 24,
                top,
                width: SIDEBAR.width - 48,
                height: 112,
                borderRadius: 16,
                border: '1.5px dashed rgba(148,180,214,0.2)',
                boxSizing: 'border-box',
                padding: '13px 16px',
                background: 'rgba(148,180,214,0.035)',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <span style={{fontFamily: MONO, fontSize: 12, color: COLORS.dim, fontWeight: 700}}>#{row.rank}</span>
                <span style={{fontSize: 18, fontWeight: 700, color: COLORS.dim}}>{m.name}</span>
              </div>
              <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 12}}>
                <span style={{fontFamily: MONO, fontSize: 15, color: COLORS.dim, letterSpacing: 1}}>menunggu…</span>
                <span style={{fontFamily: MONO, fontSize: 34, fontWeight: 900, color: COLORS.dim, lineHeight: 1}}>--,--%</span>
              </div>
              <div style={{marginTop: 12, height: 6, borderRadius: 99, background: 'rgba(148,180,214,0.1)'}} />
            </div>
          );
        }

        return (
          <div
            key={row.model}
            style={{
              position: 'absolute',
              left: 24,
              top,
              width: SIDEBAR.width - 48,
              height: 112,
              borderRadius: 16,
              border: `1.5px solid ${color}${isTop ? 'bb' : '55'}`,
              boxSizing: 'border-box',
              padding: '12px 16px',
              background: isTop ? `linear-gradient(135deg, ${color}22, rgba(10,19,33,0.2))` : `${color}0F`,
              boxShadow: isTop ? `0 0 ${18 + 8 * Math.sin(frame * 0.14)}px ${color}33` : 'none',
              opacity: Math.min(1, p * 1.5),
              transform: `translateY(${(1 - easeOut(p)) * 10}px)`,
              overflow: 'hidden',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <span style={{fontFamily: MONO, fontSize: 12, color, fontWeight: 800}}>#{row.rank}</span>
              <span style={{fontSize: 18, fontWeight: 800, color: COLORS.text}}>{m.name}</span>
              {m.old && (
                <span
                  style={{
                    marginLeft: 'auto',
                    fontFamily: MONO,
                    fontSize: 10,
                    letterSpacing: 1.4,
                    fontWeight: 800,
                    color: COLORS.muted,
                    padding: '2px 7px',
                    borderRadius: 999,
                    border: '1px solid rgba(148,180,214,0.3)',
                  }}
                >
                  LAMA
                </span>
              )}
            </div>
            <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 6}}>
              <span style={{fontSize: 13, color: COLORS.muted, fontWeight: 600}}>rata-rata</span>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 38,
                  fontWeight: 900,
                  color,
                  lineHeight: 1,
                  letterSpacing: -1,
                }}
              >
                {valueLabel}
                <span style={{fontSize: 24, marginLeft: 1}}>%</span>
              </span>
            </div>
            <div style={{marginTop: 10, height: 6, borderRadius: 99, background: 'rgba(148,180,214,0.12)', overflow: 'hidden'}}>
              <div
                style={{
                  width: `${(value / 100) * 100}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${color}88, ${color})`,
                  boxShadow: `0 0 10px ${color}88`,
                }}
              />
            </div>
          </div>
        );
      })}

      {/* Selisih rata-rata */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          top: 590,
          width: SIDEBAR.width - 48,
          height: 108,
          borderRadius: 16,
          border: '1px solid rgba(37,194,174,0.35)',
          background: 'rgba(37,194,174,0.08)',
          boxSizing: 'border-box',
          padding: '12px 16px',
          opacity: gapP,
          transform: `translateY(${(1 - gapP) * 10}px)`,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: MONO, fontSize: 11, letterSpacing: 1.8, color: COLORS.muted, fontWeight: 700}}>
            SELISIH RATA-RATA
          </span>
          <span style={{fontFamily: MONO, fontSize: 11, color: COLORS.teal, fontWeight: 800}}>#1 vs #4</span>
        </div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4}}>
          <span style={{fontFamily: MONO, fontSize: 38, fontWeight: 900, color: COLORS.teal, lineHeight: 1, letterSpacing: -1}}>
            +{gapValue.toFixed(2).replace('.', ',')}
          </span>
          <span style={{fontSize: 15, fontWeight: 700, color: COLORS.text}}>poin</span>
        </div>
        <div style={{fontSize: 13, color: COLORS.muted, marginTop: 4}}>Pure YOLO v2 vs Model 2.0 ML</div>
      </div>

      {/* Catatan + footer */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          top: 704,
          fontSize: 13,
          lineHeight: 1.35,
          color: COLORS.muted,
        }}
      >
        Dilatih dengan 948 citra multi-skenario, performa naik di semua kondisi uji.
      </div>
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          bottom: 14,
          paddingTop: 10,
          borderTop: '1px solid rgba(148,180,214,0.12)',
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: 0.3,
          color: COLORS.dim,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <span>Sumber: benchmark_summary.csv</span>
        <span>36 uji / kondisi</span>
      </div>
    </div>
  );
};

/* ---------------- Scene ---------------- */

export const S07Benchmark: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const endFade = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const headerP = spring({frame: frame - 8, fps, config: {damping: 17, mass: 0.7, stiffness: 110}});
  const chartIn = clamp01((frame - 14) / 16);

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <GridBg tone="dark" glowX="64%" glowY="30%">
        {/* Header */}
        <div
          style={{
            position: 'absolute',
            left: 54,
            top: 102,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            zIndex: 25,
            opacity: headerP,
            transform: `translateY(${(1 - headerP) * 12}px)`,
          }}
        >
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
              RIEL · HASIL BENCHMARK
            </span>
          </div>
          <div style={{fontSize: 19, fontWeight: 600, color: COLORS.muted, letterSpacing: 0.3}}>
            Apakah model baru benar-benar lebih tahan?
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: chartIn,
            transform: `translateY(${(1 - easeOut(chartIn)) * 18}px)`,
          }}
        >
          <ChartPanel frame={frame} />
          <SummarySidebar frame={frame} />
        </div>
      </GridBg>

      <TopChrome section="HASIL BENCHMARK" index="07" accent={COLORS.teal} frame={frame} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <Caption sceneId="S07" frame={frame} />

      {[
        {at: l2.startFrame - 4, file: 'whoosh.wav', vol: 0.24, dur: 24},
        {at: 62, file: 'pop.wav', vol: 0.22, dur: 10},
        {at: l3.startFrame - 2, file: 'ui_tick.wav', vol: 0.3, dur: 8},
        {at: l4.startFrame, file: 'ui_tick.wav', vol: 0.26, dur: 8},
        {at: l5.startFrame, file: 'ui_tick.wav', vol: 0.26, dur: 8},
        {at: l6.startFrame - 24, file: 'riser.wav', vol: 0.24, dur: 40},
        {at: 858, file: 'ding.wav', vol: 0.24, dur: 36},
        {at: 890, file: 'success.wav', vol: 0.22, dur: 36},
        {at: 952, file: 'pop.wav', vol: 0.22, dur: 10},
        {at: 990, file: 'ding.wav', vol: 0.2, dur: 30},
      ].map((item, i) => (
        <Sequence key={`s07-sfx-${i}`} from={item.at} durationInFrames={item.dur}>
          
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
