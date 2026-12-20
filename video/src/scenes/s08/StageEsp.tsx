import type {CSSProperties} from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Pill, glass} from '../../components/ui';
import {COLORS, MONO, clamp01, easeOut} from '../../theme';
import {CameraIcon, FADE, StageHeader} from './shared';

/* =====================================================================
   TAHAP 5 — Demo ESP32-CAM kondisi siang & malam langsung dari halaman web
   ===================================================================== */

const CARD = {left: 52, top: 186, width: 1248, height: 752, headH: 52};
const SIDE = {left: 1324, top: 186, width: 544, height: 752};

const CAPTURES = [
  {
    no: '01',
    cond: 'ESP32-CAM · SIANG',
    verdict: 'BERANTAKAN',
    conf: '100,00%',
    color: COLORS.coral,
    at: 6,
  },
  {
    no: '02',
    cond: 'ESP32-CAM · MALAM',
    verdict: 'BERANTAKAN',
    conf: '99,95%',
    color: COLORS.coral,
    at: 68,
  },
  {
    no: '03',
    cond: 'ESP32-CAM · MALAM',
    verdict: 'RAPI',
    conf: '99,97%',
    color: COLORS.teal,
    at: 136,
  },
];

export const StageEspNight: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const inP = clamp01(frame / FADE);
  const outP = clamp01((duration - frame) / FADE);
  const opacity = Math.min(inP, outP);
  const enter = easeOut(clamp01((frame - 2) / 16));

  const cardStyle: CSSProperties = {
    position: 'absolute',
    left: CARD.left,
    top: CARD.top,
    width: CARD.width,
    height: CARD.height,
    borderRadius: 20,
    overflow: 'hidden',
    background: 'rgba(10,19,33,0.92)',
    border: '1.5px solid rgba(37,194,174,0.45)',
    boxShadow: '0 24px 64px rgba(0,0,0,0.45), 0 0 36px rgba(37,194,174,0.12)',
    opacity: enter,
    transform: `translateY(${(1 - enter) * 14}px)`,
  };

  return (
    <AbsoluteFill style={{opacity}}>
      <StageHeader tag="DEMO ESP32-CAM" title="Kamera ESP32-CAM tetap akurat di kondisi siang & malam" accent={COLORS.teal} />

      {/* Kiri: rekaman halaman web ShoeSense tab ESP32-CAM */}
      <div style={cardStyle}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: CARD.headH,
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(8,15,27,0.95)',
            borderBottom: '1px solid rgba(148,180,214,0.14)',
            zIndex: 5,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: 'rgba(37,194,174,0.15)',
                border: '1px solid rgba(37,194,174,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: COLORS.teal,
              }}
            >
              <CameraIcon size={17} />
            </div>
            <span style={{fontFamily: MONO, fontSize: 14.5, fontWeight: 800, letterSpacing: 1.6, color: COLORS.text}}>
              WEBAPP SHOESENSE · TAB ESP32-CAM
            </span>
            <span style={{fontSize: 14, color: COLORS.muted, fontWeight: 600}}>siang &amp; malam</span>
          </div>
          <Pill color={COLORS.teal} size="sm">
            DEMO ESP32-CAM
          </Pill>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            top: CARD.headH + 10,
            bottom: 48,
            borderRadius: 12,
            overflow: 'hidden',
            background: '#05080F',
          }}
        >
          <OffthreadVideo
            src={staticFile('footage/demoesp32.mp4')}
            startFrom={60}
            endAt={361}
            playbackRate={1.45}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: MONO,
            fontSize: 12.5,
            color: COLORS.dim,
          }}
        >
          <span>Tampilan langsung halaman web ShoeSense · ESP32-CAM</span>
          <span style={{color: COLORS.teal, fontWeight: 700}}>Pure YOLO v2 (ESP32 &amp; Malam-Ready)</span>
        </div>
      </div>

      {/* Kanan: ringkasan pembacaan ESP32 siang & malam */}
      <div
        style={{
          position: 'absolute',
          left: SIDE.left,
          top: SIDE.top,
          width: SIDE.width,
          height: SIDE.height,
          ...glass,
          boxSizing: 'border-box',
          padding: '24px 24px',
          background: 'rgba(10,19,33,0.92)',
          display: 'flex',
          flexDirection: 'column',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 14}px)`,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.2, color: COLORS.teal, fontWeight: 800}}>
            HASIL DEMO ESP32-CAM
          </span>
          <Pill color={COLORS.teal} size="sm">
            SIANG &amp; MALAM
          </Pill>
        </div>

        <div style={{fontSize: 28, fontWeight: 900, color: COLORS.text, marginTop: 10, lineHeight: 1.2}}>
          Tetap membaca rak di kondisi gelap
        </div>
        <div style={{fontSize: 15.5, color: COLORS.muted, marginTop: 8, lineHeight: 1.45}}>
          ESP32-CAM mengirim tangkapan rak ke server, lalu Pure YOLO v2 langsung menampilkan hasil analisisnya.
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22}}>
          {CAPTURES.map((cap, idx) => {
            const nextAt = CAPTURES[idx + 1]?.at ?? 9999;
            const active = frame >= cap.at && frame < nextAt;
            const done = frame >= nextAt;
            return (
              <div
                key={cap.no}
                style={{
                  padding: '15px 18px',
                  borderRadius: 16,
                  background: active ? `${cap.color}16` : done ? 'rgba(37,194,174,0.08)' : 'rgba(148,180,214,0.04)',
                  border: `${active ? '2px' : '1.5px'} solid ${
                    active ? cap.color : done ? `${cap.color}66` : 'rgba(148,180,214,0.18)'
                  }`,
                  opacity: frame >= cap.at ? 1 : 0.5,
                }}
              >
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span style={{fontFamily: MONO, fontSize: 12.5, fontWeight: 800, color: active ? cap.color : COLORS.muted}}>
                    {cap.no} · {cap.cond}
                  </span>
                  <span style={{fontFamily: MONO, fontSize: 13, fontWeight: 800, color: cap.color}}>
                    {cap.conf}
                  </span>
                </div>
                <div style={{fontSize: 26, fontWeight: 900, color: cap.color, marginTop: 6, letterSpacing: 0.3}}>
                  {cap.verdict}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 'auto',
            padding: '14px 16px',
            borderRadius: 14,
            background: 'rgba(37,194,174,0.08)',
            border: '1px solid rgba(37,194,174,0.34)',
            fontSize: 15,
            color: COLORS.text,
            fontWeight: 600,
            lineHeight: 1.4,
          }}
        >
          ✓ Kamera ESP32-CAM siap memantau kondisi rak siang maupun malam hari.
        </div>
      </div>
    </AbsoluteFill>
  );
};
