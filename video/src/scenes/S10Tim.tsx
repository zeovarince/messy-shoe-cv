import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VO_SCENES} from '../data/voTimings';
import {COLORS, FONT, MONO, clamp01, easeOut} from '../theme';
import {Caption, EyeMark, GridBg, TopChrome} from '../components/ui';

const S = VO_SCENES.S10;

/* ---------------- Data tim ---------------- */

type Member = {
  no: string;
  alias: string;
  full: string;
  photo: string;
  pos: string;
  color: string;
  at: number;
};

const TEAM: Member[] = [
  {
    no: '01',
    alias: 'RIEL',
    full: 'A. CHOIRIL ANWAR EL ASFIHANI RISYDAN',
    photo: 'team/riel-centered.jpg',
    pos: '50% 50%',
    color: COLORS.teal,
    at: 58,
  },
  {
    no: '02',
    alias: 'RAFFI',
    full: 'RIFQI FAIRURRAFI',
    photo: 'team/rafi-centered.jpg',
    pos: '50% 50%',
    color: COLORS.amber,
    at: 80,
  },
  {
    no: '03',
    alias: 'HENDRIK',
    full: 'M. HENDRIK PURWANTO',
    photo: 'team/hendrik-centered.jpg',
    pos: '50% 50%',
    color: COLORS.blue,
    at: 102,
  },
];

const CARD = {w: 540, h: 700, top: 200, xs: [120, 690, 1260]};
const PHOTO_H = 430;
const SHIMMER_AT = 196;

/* ---------------- Kartu anggota ---------------- */

const TeamCard: React.FC<{m: Member; i: number; frame: number; fps: number}> = ({m, i, frame, fps}) => {
  const s = spring({frame: frame - m.at, fps, config: {damping: 15, mass: 0.85, stiffness: 95}});
  const settled = clamp01((frame - m.at) / 60);
  const float = Math.sin((frame - m.at) * 0.045 + i * 1.3) * 3.5 * settled;
  const zoom = 1 + 0.018 * clamp01((frame - m.at) / 270);
  const glowPulse = 0.5 + 0.5 * Math.sin((frame - m.at) * 0.09 + i * 0.7);
  const borderPulse = 0.5 + 0.5 * Math.sin((frame - m.at) * 0.12 + i * 0.5);

  const shimmerLocal = frame - (SHIMMER_AT + i * 16);
  const shimmerP = clamp01(shimmerLocal / 32);
  const shimmerOn = shimmerLocal >= 0 && shimmerLocal <= 32;
  const borderGlow = Math.min(1, s * 1.4);

  return (
    <div
      style={{
        position: 'absolute',
        left: CARD.xs[i],
        top: CARD.top,
        width: CARD.w,
        height: CARD.h,
        opacity: Math.min(1, s * 1.5),
        transform: `translateY(${(1 - s) * 84 + float}px) scale(${0.94 + 0.06 * s})`,
        transformOrigin: '50% 100%',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 24,
          overflow: 'hidden',
          background: 'rgba(10,19,33,0.94)',
          border: `1.5px solid ${m.color}${borderPulse > 0.5 ? '88' : '66'}`,
          boxShadow: `0 30px 72px rgba(0,0,0,0.52), 0 0 ${34 + 14 * glowPulse}px ${m.color}26`,
          boxSizing: 'border-box',
        }}
      >
        {/* Foto */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: CARD.w,
            height: PHOTO_H,
            overflow: 'hidden',
            background: '#0A1320',
          }}
        >
          <Img
            src={staticFile(m.photo)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: m.pos,
              transform: `scale(${zoom})`,
              filter: 'saturate(1.03) contrast(1.02)',
            }}
          />
          {/* Overlay gelap agar chip terbaca + transisi ke panel info */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(6,11,20,0.5) 0%, rgba(6,11,20,0.06) 24%, transparent 58%, rgba(9,16,29,0.72) 86%, rgba(10,19,33,0.98) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 90,
              background: `linear-gradient(0deg, ${m.color}26, transparent)`,
            }}
          />

          {/* Nomor urut */}
          <div
            style={{
              position: 'absolute',
              left: 20,
              top: 20,
              padding: '6px 12px',
              borderRadius: 9,
              background: 'rgba(6,11,20,0.74)',
              border: '1px solid rgba(148,180,214,0.28)',
              fontFamily: MONO,
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: 1.6,
              color: COLORS.text,
              backdropFilter: 'blur(6px)',
            }}
          >
            {m.no}
            <span style={{color: COLORS.dim}}> / 03</span>
          </div>

          {/* Tag kecil */}
          <div
            style={{
              position: 'absolute',
              right: 20,
              top: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              borderRadius: 9,
              background: 'rgba(6,11,20,0.74)',
              border: `1px solid ${m.color}77`,
              fontFamily: MONO,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.8,
              color: m.color,
              backdropFilter: 'blur(6px)',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: m.color,
                boxShadow: `0 0 8px ${m.color}`,
              }}
            />
            TIM PENGEMBANG
          </div>

          {/* Kilau halus setelah VO selesai */}
          {shimmerOn && (
            <div
              style={{
                position: 'absolute',
                left: -100 + shimmerP * 760,
                top: -120,
                width: 110,
                height: PHOTO_H + 240,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
                transform: 'rotate(18deg)',
                opacity: Math.sin(Math.PI * shimmerP),
                pointerEvents: 'none',
              }}
            />
          )}
        </div>

        {/* Panel info */}
        <div style={{position: 'absolute', left: 0, top: PHOTO_H, width: CARD.w, height: CARD.h - PHOTO_H}}>
          <div
            style={{
              position: 'absolute',
              left: 28,
              top: 22,
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              fontFamily: MONO,
              fontSize: 12.5,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: m.color,
            }}
          >
            <span style={{width: 18, height: 3, borderRadius: 2, background: m.color}} />
            ANGGOTA TIM PENGEMBANG
          </div>

          {/* Nama lengkap — area 2 baris agar semua kartu sejajar */}
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 48,
              height: 88,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                fontSize: 28.5,
                fontWeight: 900,
                color: COLORS.text,
                lineHeight: 1.2,
                letterSpacing: 0.2,
                textTransform: 'uppercase',
              }}
            >
              {m.full}
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 144,
              height: 1,
              background: 'rgba(148,180,214,0.16)',
            }}
          />

          {/* Alias */}
          <div style={{position: 'absolute', left: 28, top: 162, display: 'flex', alignItems: 'center', gap: 12}}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '7px 16px',
                borderRadius: 999,
                background: `${m.color}1C`,
                border: `1.5px solid ${m.color}88`,
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 900,
                letterSpacing: 2,
                color: m.color,
                boxShadow: `0 0 18px ${m.color}26`,
              }}
            >
              {m.alias}
            </div>
            <span style={{fontSize: 14.5, color: COLORS.muted, fontWeight: 600}}>Nama panggilan di video</span>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              bottom: 16,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: MONO,
              fontSize: 11.5,
              letterSpacing: 1.6,
              color: COLORS.dim,
              fontWeight: 700,
            }}
          >
            <span>MATA KEDUA UNTUK LAB</span>
            <span style={{color: m.color, opacity: 0.85}}>COMPUTER VISION</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Scene ---------------- */

export const S10Tim: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const endFade = interpolate(frame, [durationInFrames - 14, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const startFade = 1 - clamp01(frame / 8);

  const headerP = easeOut(clamp01((frame - 6) / 18));
  const footerP = easeOut(clamp01((frame - (114)) / 18));

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <GridBg tone="teal" glowX="50%" glowY="28%">
        {/* Cahaya lembut di belakang tiap kartu */}
        {TEAM.map((m, i) => {
          const s = clamp01((frame - m.at) / 24);
          return (
            <div
              key={`glow-${m.alias}`}
              style={{
                position: 'absolute',
                left: CARD.xs[i] + 60,
                top: 250,
                width: 420,
                height: 520,
                borderRadius: '50%',
                background: `radial-gradient(ellipse at center, ${m.color}30, transparent 68%)`,
                filter: 'blur(16px)',
                opacity: s * 0.9,
                pointerEvents: 'none',
              }}
            />
          );
        })}

        {/* Header */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 102,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
            opacity: headerP,
            transform: `translateY(${(1 - headerP) * 12}px)`,
          }}
        >
          <span style={{width: 54, height: 1.5, background: 'rgba(245,185,66,0.55)'}} />
          <span style={{fontFamily: MONO, fontSize: 14, fontWeight: 800, letterSpacing: 4, color: COLORS.amber}}>
            TERIMA KASIH SUDAH MENYAKSIKAN
          </span>
          <span style={{width: 54, height: 1.5, background: 'rgba(245,185,66,0.55)'}} />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 124,
            textAlign: 'center',
            fontSize: 48,
            fontWeight: 900,
            letterSpacing: -0.2,
            color: COLORS.text,
            lineHeight: 1.12,
            opacity: headerP,
            transform: `translateY(${(1 - headerP) * 16}px)`,
            textShadow: '0 12px 40px rgba(0,0,0,0.45)',
          }}
        >
          Tim Pengembang <span style={{color: COLORS.teal}}>Mata Kedua</span>
        </div>

        {/* Kartu tim */}
        {TEAM.map((m, i) => (
          <TeamCard key={m.alias} m={m} i={i} frame={frame} fps={fps} />
        ))}

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 920,
            display: 'flex',
            justifyContent: 'center',
            opacity: footerP,
            transform: `translateY(${(1 - footerP) * 12}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '8px 22px',
              borderRadius: 999,
              background: 'rgba(8,16,28,0.72)',
              border: '1px solid rgba(148,180,214,0.2)',
              fontFamily: MONO,
              fontSize: 13.5,
              fontWeight: 700,
              letterSpacing: 2.4,
              color: COLORS.muted,
            }}
          >
            <EyeMark size={17} color={COLORS.teal} />
            <span>
              <span style={{color: COLORS.text}}>MATA KEDUA UNTUK LAB</span> · PROYEK COMPUTER VISION
            </span>
          </div>
        </div>
      </GridBg>

      <TopChrome section="TIM PENGEMBANG" index="10" accent={COLORS.teal} frame={frame} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: startFade, zIndex: 99}} />
      <Caption sceneId="S10" frame={frame} />

      {[
        {at: 4, file: 'whoosh.wav', vol: 0.22, dur: 24},
        {at: 58, file: 'pop.wav', vol: 0.24, dur: 10},
        {at: 80, file: 'pop.wav', vol: 0.24, dur: 10},
        {at: 102, file: 'pop.wav', vol: 0.24, dur: 10},
        {at: 104, file: 'ding.wav', vol: 0.18, dur: 36},
        {at: 116, file: 'ui_tick.wav', vol: 0.24, dur: 8},
        {at: SHIMMER_AT, file: 'whoosh.wav', vol: 0.16, dur: 26},
        {at: SHIMMER_AT + 34, file: 'success.wav', vol: 0.2, dur: 40},
      ].map((item, i) => (
        <Sequence key={`s10-sfx-${i}`} from={item.at} durationInFrames={item.dur}>
          
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
