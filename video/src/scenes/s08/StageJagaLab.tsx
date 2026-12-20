import type {CSSProperties} from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Pill, glass} from '../../components/ui';
import {COLORS, MONO, clamp01, easeOut} from '../../theme';
import {CameraIcon, FADE, StageHeader} from './shared';

/* =====================================================================
   TAHAP 3 — Mode Jaga Lab asli dari halaman web (demowebcam.mp4)
   ===================================================================== */

const CARD = {left: 52, top: 186, width: 1228, height: 752, headH: 52};
const SIDE = {left: 1304, top: 186, width: 564, height: 752};

const STEPS = [
  {
    n: '01',
    title: 'Deteksi orang & sepatu',
    sub: 'Kotak oranye menandai orang, kotak biru menandai sepatu di area rak.',
    color: COLORS.amber,
  },
  {
    n: '02',
    title: 'Tunggu rak kosong & stabil',
    sub: 'Setelah pengunjung meninggalkan area rak, sistem memotret frame bersih.',
    color: COLORS.blue,
  },
  {
    n: '03',
    title: 'Klasifikasi otomatis',
    sub: 'Pure YOLO v2 menilai kondisi rak — rapi atau berantakan beserta confidence.',
    color: COLORS.teal,
  },
];

export const StageJagaLab: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const inP = clamp01(frame / FADE);
  const outP = clamp01((duration - frame) / FADE);
  const opacity = Math.min(inP, outP);
  const enter = easeOut(clamp01((frame - 2) / 16));

  const activeIdx = frame < 82 ? 0 : frame < 162 ? 1 : 2;

  const cardStyle: CSSProperties = {
    position: 'absolute',
    left: CARD.left,
    top: CARD.top,
    width: CARD.width,
    height: CARD.height,
    borderRadius: 20,
    overflow: 'hidden',
    background: 'rgba(10,19,33,0.92)',
    border: '1.5px solid rgba(148,180,214,0.28)',
    boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
    opacity: enter,
    transform: `translateY(${(1 - enter) * 14}px)`,
  };

  return (
    <AbsoluteFill style={{opacity}}>
      <StageHeader tag="DEMO SISTEM" title="Mode Jaga Lab: deteksi dua tahap otomatis" accent={COLORS.teal} />

      {/* Kiri: rekaman halaman web ShoeSense saat Mode Jaga Lab berjalan */}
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
              WEBAPP SHOESENSE · MODE JAGA LAB
            </span>
            <span style={{fontSize: 14, color: COLORS.muted, fontWeight: 600}}>tab Kamera</span>
          </div>
          <Pill color={COLORS.teal} size="sm">
            REKAMAN WEB ASLI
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
            src={staticFile('footage/demowebcam.mp4')}
            startFrom={130}
            endAt={365}
            playbackRate={1}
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
          <span>Tampilan langsung halaman web ShoeSense (Kamera · Mode Jaga Lab)</span>
          <span style={{color: COLORS.teal, fontWeight: 700}}>Pure YOLO · Deteksi + Klasifikasi</span>
        </div>
      </div>

      {/* Kanan: ringkasan alur dua tahap yang sedang terjadi di web */}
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
          <span style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.2, color: COLORS.amber, fontWeight: 800}}>
            ALUR MODE JAGA LAB
          </span>
          <Pill color={COLORS.amber} size="sm">
            2 TAHAP
          </Pill>
        </div>

        <div style={{fontSize: 28, fontWeight: 900, color: COLORS.text, marginTop: 10, lineHeight: 1.2}}>
          Menunggu rak kosong sebelum menilai
        </div>
        <div style={{fontSize: 15.5, color: COLORS.muted, marginTop: 8, lineHeight: 1.45}}>
          Di halaman web, Mode Jaga Lab aktif otomatis dan memproses frame kamera secara bertahap.
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22}}>
          {STEPS.map((step, i) => {
            const active = i === activeIdx;
            const done = i < activeIdx;
            return (
              <div
                key={step.n}
                style={{
                  padding: '16px 18px',
                  borderRadius: 16,
                  background: active ? `${step.color}16` : done ? 'rgba(37,194,174,0.08)' : 'rgba(148,180,214,0.04)',
                  border: `${active ? '2px' : '1.5px'} solid ${
                    active ? step.color : done ? 'rgba(37,194,174,0.45)' : 'rgba(148,180,214,0.18)'
                  }`,
                  boxShadow: active ? `0 0 24px ${step.color}26` : 'none',
                  opacity: active || done ? 1 : 0.72,
                }}
              >
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span style={{fontFamily: MONO, fontSize: 13, fontWeight: 900, color: active ? step.color : done ? COLORS.teal : COLORS.dim}}>
                    TAHAP {step.n}
                  </span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 1,
                      padding: '3px 9px',
                      borderRadius: 999,
                      color: active ? '#06131F' : done ? COLORS.teal : COLORS.dim,
                      background: active ? step.color : done ? 'rgba(37,194,174,0.14)' : 'rgba(148,180,214,0.08)',
                    }}
                  >
                    {done ? '✓ SELESAI' : active ? '● BERJALAN' : 'BERIKUTNYA'}
                  </span>
                </div>
                <div style={{fontSize: 21, fontWeight: 800, color: COLORS.text, marginTop: 8}}>{step.title}</div>
                <div style={{fontSize: 14.5, color: COLORS.muted, marginTop: 5, lineHeight: 1.4}}>{step.sub}</div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 'auto',
            padding: '13px 16px',
            borderRadius: 14,
            background: 'rgba(37,194,174,0.08)',
            border: '1px solid rgba(37,194,174,0.32)',
            fontSize: 14.5,
            color: COLORS.text,
            fontWeight: 600,
          }}
        >
          ✓ Bounding box orang (oranye) &amp; sepatu (biru) tampil langsung di panel Hasil Analisis.
        </div>
      </div>
    </AbsoluteFill>
  );
};
