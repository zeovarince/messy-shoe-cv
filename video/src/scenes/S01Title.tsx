import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, MONO, datasetImg, rand} from '../theme';
import {EyeMark} from '../components/ui';
import {Lens3D} from '../components/Lens3D';

const COLS = 5;
const ROWS = 4;
const TILE_W = 1920 / COLS;
const TILE_H = 1080 / ROWS;

const CONDITIONS = ['orig', 'orig', 'esp32', 'orig', 'lowres', 'orig', 'esp32', 'orig', 'orig', 'lowres'] as const;

export const S01Title: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const titleSpring = spring({frame: frame - 34, fps, config: {damping: 18, mass: 0.8, stiffness: 90}});
  const subSpring = spring({frame: frame - 58, fps, config: {damping: 20, mass: 0.8, stiffness: 100}});
  const namesP = interpolate(frame, [84, 104], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lineP = interpolate(frame, [24, 56], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scanX = interpolate(frame, [120, 186], [-300, 2220], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scanOpacity = interpolate(frame, [118, 128, 178, 188], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const endFade = interpolate(frame, [durationInFrames - 9, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.035]);

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      {/* Mosaik 5×4 tile dataset */}
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {Array.from({length: COLS * ROWS}).map((_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          const cx = Math.abs(col - (COLS - 1) / 2);
          const cy = Math.abs(row - (ROWS - 1) / 2);
          const delay = 2 + cx * 4.5 + cy * 4 + rand(i + 3) * 5;
          const s = spring({frame: frame - delay, fps, config: {damping: 15, mass: 0.6, stiffness: 115}});
          const cond = CONDITIONS[i % CONDITIONS.length];
          const imgIndex = (i * 7 + 3) % 36;
          const flicker = frame < 120 ? Math.pow(Math.max(0, Math.sin(frame * 0.42 + i * 1.7)), 2) * (1 - frame / 120) : 0;
          const tint = i % 2 === 0 ? COLORS.coral : COLORS.teal;
          const dim = interpolate(frame, [0, 90], [0.1, 0.62], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: col * TILE_W,
                top: row * TILE_H,
                width: TILE_W + 1,
                height: TILE_H + 1,
                transform: `perspective(1400px) rotateY(${(1 - s) * -95}deg) scale(${0.86 + 0.14 * s})`,
                opacity: Math.min(1, s * 1.6),
                overflow: 'hidden',
                background: '#0B1526',
              }}
            >
              <Img
                src={staticFile(datasetImg(cond, imgIndex))}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: `saturate(0.85) brightness(${0.72 + (1 - dim) * 0.2})`,
                }}
              />
              <div style={{position: 'absolute', inset: 0, background: COLORS.bg, opacity: dim}} />
              <div style={{position: 'absolute', inset: 0, background: tint, opacity: flicker * 0.55}} />
              <div style={{position: 'absolute', inset: 0, border: '1px solid rgba(7,13,24,0.85)'}} />
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Overlay gelap agar judul terbaca */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 72% 62% at 50% 50%, rgba(6,12,22,0.86) 0%, rgba(6,12,22,0.72) 45%, rgba(6,12,22,0.45) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(4,8,16,0.65), transparent 30%, transparent 70%, rgba(4,8,16,0.8))',
        }}
      />

      <div style={{position: 'absolute', left: -54, top: 310, width: 330, height: 400, opacity: 0.8}}>
        <Lens3D width={330} height={400} />
      </div>
      <div style={{position: 'absolute', right: -54, top: 310, width: 330, height: 400, opacity: 0.8}}>
        <Lens3D width={330} height={400} color="#5b9dff" />
      </div>

      {/* Garis aksen atas */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          opacity: lineP,
          transform: `translateY(${(1 - lineP) * 14}px)`,
        }}
      >
        <div style={{height: 1, width: 130, background: 'linear-gradient(90deg, transparent, rgba(37,194,174,0.8))'}} />
        <EyeMark size={22} color={COLORS.teal} />
        <div style={{fontFamily: MONO, fontSize: 19, letterSpacing: 6, color: 'rgba(238,244,251,0.8)'}}>
          PROYEK COMPUTER VISION · LAB SISTER
        </div>
        <div style={{height: 1, width: 130, background: 'linear-gradient(90deg, rgba(37,194,174,0.8), transparent)'}} />
      </div>

      {/* Judul utama */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 40}}>
        <div
          style={{
            opacity: Math.min(1, titleSpring * 1.4),
            transform: `translateY(${(1 - titleSpring) * 46}px) scale(${0.94 + 0.06 * titleSpring})`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 172,
              lineHeight: 0.98,
              fontWeight: 900,
              letterSpacing: 10,
              color: COLORS.text,
              textShadow: '0 16px 60px rgba(0,0,0,0.7)',
            }}
          >
            MATA KEDUA
          </div>
          <div
            style={{
              fontSize: 172,
              lineHeight: 1.02,
              fontWeight: 900,
              letterSpacing: 10,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 30,
              marginTop: 4,
            }}
          >
            <span
              style={{
                color: COLORS.teal,
                textShadow: '0 0 60px rgba(37,194,174,0.45), 0 16px 60px rgba(0,0,0,0.7)',
              }}
            >
              UNTUK
            </span>
            <span style={{color: COLORS.text, textShadow: '0 16px 60px rgba(0,0,0,0.7)'}}>LAB</span>
          </div>
        </div>

        <div
          style={{
            marginTop: 34,
            opacity: subSpring,
            transform: `translateY(${(1 - subSpring) * 24}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 26,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 56, height: 4, borderRadius: 99, background: COLORS.teal}} />
            <div style={{fontSize: 36, fontWeight: 600, letterSpacing: 1.2, color: COLORS.text}}>
              Sistem Computer Vision Penilai Kerapian Rak Sepatu
            </div>
            <div style={{width: 56, height: 4, borderRadius: 99, background: COLORS.coral}} />
          </div>
          <div
            style={{
              opacity: namesP,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              padding: '11px 30px',
              borderRadius: 999,
              background: 'rgba(8,15,27,0.72)',
              border: '1px solid rgba(148,180,214,0.25)',
              fontSize: 25,
              fontWeight: 700,
              letterSpacing: 3,
              color: COLORS.text,
            }}
          >
            <span style={{color: COLORS.amber}}>RAFFI</span>
            <span style={{color: COLORS.dim}}>·</span>
            <span style={{color: COLORS.blue}}>HENDRIK</span>
            <span style={{color: COLORS.dim}}>·</span>
            <span style={{color: COLORS.teal}}>RIEL</span>
          </div>
        </div>
      </AbsoluteFill>

      {/* Scan line menyapu kiri ke kanan */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: scanX,
          width: 180,
          opacity: scanOpacity,
          background: 'linear-gradient(90deg, transparent, rgba(37,194,174,0.28) 65%, rgba(238,244,251,0.8) 96%, transparent)',
          transform: 'skewX(-12deg)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 38,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: MONO,
          fontSize: 16,
          letterSpacing: 4,
          color: 'rgba(147,166,190,0.7)',
          opacity: namesP,
        }}
      >
        194 FOTO ASLI · 1.128 CITRA MULTI-SKENARIO · 5 KONDISI KAMERA
      </div>

      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 50}} />
    </AbsoluteFill>
  );
};
