import type {CSSProperties} from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Pill, glass} from '../../components/ui';
import {COLORS, MONO, clamp01, easeOut} from '../../theme';
import {BellIcon, DownloadIcon, FADE, SirenIcon, StageHeader} from './shared';

/* =====================================================================
   TAHAP 4 — Alarm, Notifikasi Chrome, Statistik & Export CSV (halaman web asli)
   ===================================================================== */

const TOP = 184;
const CARD_W = 900;
const CARD_H = 602;

const cardShell = (left: number, accent: string, enter: number): CSSProperties => ({
  position: 'absolute',
  left,
  top: TOP,
  width: CARD_W,
  height: CARD_H,
  borderRadius: 20,
  overflow: 'hidden',
  background: 'rgba(10,19,33,0.92)',
  border: `1.5px solid ${accent}55`,
  boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
  opacity: enter,
  transform: `translateY(${(1 - enter) * 14}px)`,
});

const STATUS_ITEMS = [
  {label: 'ALARM PC ADMIN', value: 'alrm.mp3 aktif', color: COLORS.coral, at: 18},
  {label: 'NOTIFIKASI DESKTOP', value: 'Popup Google Chrome', color: COLORS.amber, at: 44},
  {label: 'LED INDIKATOR ESP32', value: 'Sinyal status ke device', color: COLORS.blue, at: 72},
  {label: 'STATISTIK & LOG', value: 'Riwayat + Export CSV', color: COLORS.teal, at: 100},
];

export const StageAlarm: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const inP = clamp01(frame / FADE);
  const outP = clamp01((duration - frame) / FADE);
  const opacity = Math.min(inP, outP);
  const enter = easeOut(clamp01((frame - 2) / 16));

  return (
    <AbsoluteFill style={{opacity}}>
      <StageHeader tag="DEMO SISTEM" title="Alarm, notifikasi desktop, LED & riwayat otomatis" accent={COLORS.coral} />

      {/* Kiri: rekaman web saat notifikasi Chrome muncul */}
      <div style={cardShell(52, COLORS.coral, enter)}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 48,
            padding: '0 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(8,15,27,0.95)',
            borderBottom: '1px solid rgba(148,180,214,0.14)',
            zIndex: 5,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <span style={{color: COLORS.coral, display: 'inline-flex'}}>
              <BellIcon size={19} />
            </span>
            <span style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 800, letterSpacing: 1.5, color: COLORS.text}}>
              NOTIFIKASI DESKTOP CHROME
            </span>
          </div>
          <Pill color={COLORS.teal} size="sm">
            REKAMAN WEB ASLI
          </Pill>
        </div>
        <div style={{position: 'absolute', left: 12, right: 12, top: 56, bottom: 12, borderRadius: 12, overflow: 'hidden', background: '#05080F'}}>
          <OffthreadVideo
            src={staticFile('footage/demowebcam.mp4')}
            startFrom={325}
            endAt={531}
            playbackRate={1.02}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      </div>

      {/* Kanan: rekaman web panel Mode Jaga Lab, Alarm, Statistik, Riwayat & Export CSV */}
      <div style={cardShell(968, COLORS.teal, enter)}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 48,
            padding: '0 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(8,15,27,0.95)',
            borderBottom: '1px solid rgba(148,180,214,0.14)',
            zIndex: 5,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <span style={{color: COLORS.amber, display: 'inline-flex'}}>
              <SirenIcon size={19} />
            </span>
            <span style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 800, letterSpacing: 1.5, color: COLORS.text}}>
              PANEL ALARM, STATISTIK &amp; EXPORT CSV
            </span>
          </div>
          <Pill color={COLORS.teal} size="sm">
            REKAMAN WEB ASLI
          </Pill>
        </div>
        <div style={{position: 'absolute', left: 12, right: 12, top: 56, bottom: 12, borderRadius: 12, overflow: 'hidden', background: '#05080F'}}>
          <OffthreadVideo
            src={staticFile('footage/demojagalab.mp4')}
            startFrom={40}
            endAt={256}
            playbackRate={1.08}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      </div>

      {/* Strip ringkasan 4 aksi otomatis */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 804,
          width: 1816,
          height: 124,
          ...glass,
          boxSizing: 'border-box',
          padding: '16px 22px',
          background: 'rgba(10,19,33,0.9)',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {STATUS_ITEMS.map((item, i) => {
          const on = frame >= item.at;
          const p = clamp01((frame - item.at) / 10);
          return (
            <div
              key={item.label}
              style={{
                flex: 1,
                height: 86,
                borderRadius: 14,
                padding: '12px 16px',
                boxSizing: 'border-box',
                background: on ? `${item.color}14` : 'rgba(148,180,214,0.04)',
                border: `1.5px solid ${on ? `${item.color}88` : 'rgba(148,180,214,0.16)'}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                opacity: 0.45 + 0.55 * p,
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <span style={{fontFamily: MONO, fontSize: 11.5, letterSpacing: 1.6, fontWeight: 800, color: on ? item.color : COLORS.dim}}>
                  {item.label}
                </span>
                {i === 3 ? (
                  <DownloadIcon size={16} color={on ? item.color : COLORS.dim} />
                ) : (
                  <span style={{width: 8, height: 8, borderRadius: '50%', background: on ? item.color : COLORS.dim}} />
                )}
              </div>
              <div style={{fontSize: 20, fontWeight: 800, color: on ? COLORS.text : COLORS.muted, marginTop: 6}}>
                {item.value}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
