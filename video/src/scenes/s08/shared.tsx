import type {ReactNode} from 'react';
import {Pill} from '../../components/ui';
import {VO_SCENES} from '../../data/voTimings';
import {COLORS, MONO, clamp01} from '../../theme';

export const S08 = VO_SCENES.S08;

/* ---------------- Batas tahap S08 ---------------- */

export const FADE = 9;
export const B2 = S08.lineById.s08_l2.startFrame - 7; // 203
export const B3 = S08.lineById.s08_l3.startFrame - 7; // 330
export const B4 = S08.lineById.s08_l4.startFrame - 7; // 556
export const B5 = S08.lineById.s08_l5.startFrame - 7; // 750

export const D1 = B2 + FADE;
export const D2 = B3 - B2 + FADE;
export const D3 = B4 - B3 + FADE;
export const D4 = B5 - B4 + FADE;

/* ---------------- Header ---------------- */

export const StageHeader: React.FC<{tag: string; title: string; accent?: string}> = ({
  tag,
  title,
  accent = COLORS.teal,
}) => (
  <div style={{position: 'absolute', left: 54, top: 100, display: 'flex', alignItems: 'center', gap: 16, zIndex: 25}}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '7px 16px 7px 9px',
        borderRadius: 999,
        background: `${accent}16`,
        border: `1.5px solid ${accent}66`,
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: `${accent}30`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          fontWeight: 900,
          fontSize: 15,
          color: accent,
        }}
      >
        R
      </div>
      <span style={{fontSize: 16, fontWeight: 800, letterSpacing: 1.8, color: accent}}>RIEL · {tag}</span>
    </div>
    <div style={{fontSize: 19, fontWeight: 600, color: COLORS.muted, letterSpacing: 0.3}}>{title}</div>
  </div>
);

/* ---------------- Ikon ---------------- */

export const WarningIcon: React.FC<{size?: number; color?: string}> = ({size = 28, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 5 L29 27 H3 Z" />
    <path d="M16 13v6" />
    <circle cx="16" cy="23" r="0.6" fill={color} />
  </svg>
);

export const BellIcon: React.FC<{size?: number; color?: string}> = ({size = 26, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 22c2-2 2.5-5 2.5-8a5.5 5.5 0 0 1 11 0c0 3 .5 6 2.5 8Z" />
    <path d="M13 25.5a3.2 3.2 0 0 0 6 0" />
    <path d="M16 5v2.5" />
  </svg>
);

export const DownloadIcon: React.FC<{size?: number; color?: string}> = ({size = 22, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v12" />
    <path d="M7 11l5 5 5-5" />
    <path d="M4 20h16" />
  </svg>
);

export const UploadIcon: React.FC<{size?: number; color?: string}> = ({size = 22, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 16V4" />
    <path d="M7 8l5-5 5 5" />
    <path d="M4 20h16" />
  </svg>
);

export const CameraIcon: React.FC<{size?: number; color?: string}> = ({size = 22, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8.5h3l1.6-2.5h8.8L18 8.5h3v10.5H3Z" />
    <circle cx="12" cy="13.5" r="3.4" />
  </svg>
);

export const SirenIcon: React.FC<{size?: number; color?: string}> = ({size = 24, color = 'currentColor'}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 24v-6a8 8 0 0 1 16 0v6" />
    <path d="M5 24h22v3H5Z" />
    <path d="M16 4v2M5.5 8l1.8 1.5M26.5 8l-1.8 1.5" />
  </svg>
);

/* ---------------- Kartu kamera Jaga Lab ---------------- */

export const CamStageCard: React.FC<{children: ReactNode; footer: ReactNode; glow?: number}> = ({
  children,
  footer,
  glow = 0,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 56,
      top: 186,
      width: 940,
      height: 752,
      borderRadius: 22,
      overflow: 'hidden',
      background: '#070E1A',
      border: `2px solid ${glow > 0.02 ? `rgba(255,107,94,${clamp01(0.5 + 0.45 * glow)})` : 'rgba(148,180,214,0.25)'}`,
      boxShadow:
        glow > 0.02
          ? `0 26px 70px rgba(0,0,0,0.45), 0 0 ${30 + 22 * glow}px rgba(255,107,94,${0.2 + 0.3 * glow})`
          : '0 26px 70px rgba(0,0,0,0.45)',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        right: 0,
        height: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        background: 'rgba(8,15,27,0.94)',
        borderBottom: '1px solid rgba(148,180,214,0.14)',
        zIndex: 8,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        <span style={{width: 9, height: 9, borderRadius: '50%', background: COLORS.coral, boxShadow: `0 0 10px ${COLORS.coral}`}} />
        <span style={{fontFamily: MONO, fontSize: 14, fontWeight: 800, letterSpacing: 2, color: COLORS.text}}>
          CAM-01 · JAGA LAB
        </span>
        <span style={{fontFamily: MONO, fontSize: 12, color: COLORS.dim, letterSpacing: 1}}>LIVE</span>
      </div>
      <Pill color={COLORS.amber} size="sm">
        SIMULASI
      </Pill>
    </div>
    <div style={{position: 'absolute', left: 0, top: 50, width: 940, height: 528, overflow: 'hidden', background: '#04070C'}}>
      {children}
    </div>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 578,
        right: 0,
        bottom: 0,
        background: 'rgba(6,12,22,0.74)',
        borderTop: '1px solid rgba(148,180,214,0.14)',
      }}
    >
      {footer}
    </div>
  </div>
);

export type CamLog = {at: number; text: string};

export const CamLogFooter: React.FC<{
  local: number;
  logs: CamLog[];
  statusText: string;
  statusColor: string;
}> = ({local, logs, statusText, statusColor}) => {
  const visible = logs.filter((l) => l.at <= local).slice(-3);
  return (
    <div
      style={{
        height: '100%',
        boxSizing: 'border-box',
        padding: '13px 22px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <span style={{fontFamily: MONO, fontSize: 12.5, letterSpacing: 2.2, color: COLORS.amber, fontWeight: 800}}>
          LOG SISTEM
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: MONO,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: statusColor,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: statusColor,
              boxShadow: `0 0 10px ${statusColor}`,
              opacity: 0.55 + 0.45 * Math.abs(Math.sin(local * 0.22)),
            }}
          />
          {statusText}
        </span>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 4, minHeight: 74, justifyContent: 'flex-end'}}>
        {visible.map((line, i) => {
          const latest = i === visible.length - 1;
          const p = clamp01((local - line.at) / 6);
          return (
            <div
              key={line.text}
              style={{
                fontFamily: MONO,
                fontSize: 14.5,
                lineHeight: 1.35,
                color: latest ? COLORS.text : COLORS.muted,
                opacity: latest ? 0.5 + 0.5 * p : 0.8,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              <span style={{color: latest ? statusColor : COLORS.dim, marginRight: 8}}>›</span>
              {line.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- Kolom kanan Jaga Lab ---------------- */

export type LabStep = {n: number; title: string; sub: string};

export const LAB_STEPS: LabStep[] = [
  {n: 1, title: 'Deteksi orang & sepatu', sub: 'Kotak oranye = orang · biru = sepatu'},
  {n: 2, title: 'Tunggu rak kosong & stabil', sub: '8 frame stabil sebelum memotret'},
  {n: 3, title: 'Klasifikasi rak', sub: 'Pure YOLO v2 → rapi / berantakan'},
  {n: 4, title: 'Alarm + notifikasi + LED', sub: 'Statistik tercatat otomatis'},
];

/** state: 0 = menunggu, 1 = aktif, 2 = selesai */
const StepCard: React.FC<{step: LabStep; state: number}> = ({step, state}) => {
  const active = state === 1;
  const done = state === 2;
  return (
    <div
      style={{
        height: 136,
        borderRadius: 16,
        padding: '14px 14px 12px 15px',
        boxSizing: 'border-box',
        background: active
          ? 'rgba(245,185,66,0.10)'
          : done
            ? 'rgba(37,194,174,0.07)'
            : 'rgba(12,22,38,0.72)',
        border: `${active ? '2px' : '1.5px'} solid ${
          active ? 'rgba(245,185,66,0.82)' : done ? 'rgba(37,194,174,0.45)' : 'rgba(148,180,214,0.2)'
        }`,
        boxShadow: active ? '0 0 26px rgba(245,185,66,0.2)' : 'none',
        display: 'flex',
        gap: 12,
        alignItems: 'flex-start',
        opacity: state === 0 ? 0.72 : 1,
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: '50%',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          fontSize: 15,
          fontWeight: 900,
          color: done ? '#04211D' : active ? '#2A1703' : COLORS.muted,
          background: done ? COLORS.teal : active ? COLORS.amber : 'rgba(148,180,214,0.14)',
          border: `1.5px solid ${done ? COLORS.teal : active ? COLORS.amber : 'rgba(148,180,214,0.32)'}`,
        }}
      >
        {done ? '✓' : step.n}
      </div>
      <div style={{flex: 1, minWidth: 0}}>
        <div
          style={{
            fontSize: 20.5,
            fontWeight: 800,
            color: state === 0 ? COLORS.muted : COLORS.text,
            lineHeight: 1.16,
            letterSpacing: 0.1,
          }}
        >
          {step.title}
        </div>
        <div
          style={{
            fontSize: 14,
            color: active ? '#EBD3A2' : COLORS.muted,
            marginTop: 5,
            lineHeight: 1.32,
          }}
        >
          {step.sub}
        </div>
      </div>
      <div
        style={{
          flexShrink: 0,
          marginTop: 2,
          fontFamily: MONO,
          fontSize: 10.5,
          fontWeight: 800,
          letterSpacing: 1.1,
          padding: '4px 8px',
          borderRadius: 999,
          color: active ? '#2A1703' : done ? COLORS.teal : COLORS.dim,
          background: active ? COLORS.amber : done ? 'rgba(37,194,174,0.12)' : 'rgba(148,180,214,0.08)',
          border: `1px solid ${active ? COLORS.amber : done ? 'rgba(37,194,174,0.4)' : 'rgba(148,180,214,0.18)'}`,
          whiteSpace: 'nowrap',
        }}
      >
        {active ? 'AKTIF' : done ? 'SELESAI' : 'MENUNGGU'}
      </div>
    </div>
  );
};

export const LabRightShell: React.FC<{steps: number[]; children: ReactNode}> = ({steps, children}) => (
  <div style={{position: 'absolute', left: 1020, top: 186, width: 844, height: 752}}>
    <div style={{height: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 11,
            background: 'rgba(245,185,66,0.14)',
            border: '1.5px solid rgba(245,185,66,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={COLORS.amber} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3.2" />
            <path d="M2.5 12c2.5-4.6 5.8-6.8 9.5-6.8s7 2.2 9.5 6.8c-2.5 4.6-5.8 6.8-9.5 6.8S5 16.6 2.5 12Z" />
          </svg>
        </div>
        <div>
          <div style={{fontFamily: MONO, fontSize: 14, letterSpacing: 2.4, color: COLORS.amber, fontWeight: 800}}>
            MODE JAGA LAB
          </div>
          <div style={{fontSize: 15.5, color: COLORS.muted, fontWeight: 600, marginTop: 1}}>Alur otomatis 4 langkah</div>
        </div>
      </div>
      <Pill color={COLORS.amber} size="sm">
        4 LANGKAH
      </Pill>
    </div>
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 12}}>
      {LAB_STEPS.map((step, i) => (
        <StepCard key={step.n} step={step} state={steps[i] ?? 0} />
      ))}
    </div>
    <div style={{position: 'absolute', left: 0, top: 362, width: 844, height: 390}}>{children}</div>
  </div>
);

export const panelCardStyle = {
  position: 'absolute' as const,
  inset: 0,
  borderRadius: 20,
  border: '1px solid rgba(148,180,214,0.22)',
  background: 'rgba(10,19,33,0.9)',
  boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
  boxSizing: 'border-box' as const,
  overflow: 'hidden',
};
