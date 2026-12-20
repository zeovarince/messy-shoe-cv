import {AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, MONO, clamp01, pop} from '../theme';
import {CornerBrackets, TopChrome} from '../components/ui';

export const S00ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const questionStart = 120;
  const questionEnd = 330;
  const questionIn = clamp01((frame - questionStart) / 14);
  const questionOut = 1 - clamp01((frame - (questionEnd - 20)) / 20);
  const questionAlpha = questionIn * questionOut;

  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.04]);
  const scanTop = (frame * 5) % 1180 - 40;
  const endFade = interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rapP = pop(frame, questionStart + 2, 16);
  const atauP = clamp01((frame - questionStart - 16) / 10);
  const berP = pop(frame, questionStart + 26, 18);
  const underline = clamp01((frame - questionStart - 52) / 26);

  const totalSec = Math.floor(frame / 30);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');
  const ff = String(frame % 30).padStart(2, '0');

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      {/* Video pembukaan penuh beserta suara asli */}
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo
          src={staticFile('footage/pembukaan.mp4')}
          startFrom={0}
          volume={1.45}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      {/* Overlay bioskop + gradasi agar HUD terbaca tanpa menutup wajah */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(4,8,16,0.72) 0%, rgba(4,8,16,0.12) 22%, rgba(4,8,16,0.06) 68%, rgba(4,8,16,0.76) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 84% 78% at 50% 46%, transparent 52%, rgba(3,7,14,0.52) 100%)',
        }}
      />

      <TopChrome section="PEMBUKAAN" index="00" frame={frame} />

      {/* HUD viewfinder */}
      <CornerBrackets inset={30} size={44} thickness={3} color="rgba(238,244,251,0.55)" />
      <div
        style={{
          position: 'absolute',
          top: 116,
          right: 62,
          fontFamily: MONO,
          fontSize: 19,
          letterSpacing: 2.5,
          color: 'rgba(238,244,251,0.78)',
          display: 'flex',
          gap: 16,
          alignItems: 'center',
        }}
      >
        <span style={{color: COLORS.coral}}>●</span>
        <span>LAB SISTER · PEMBUKAAN</span>
        <span style={{color: COLORS.dim}}>|</span>
        <span>CAM-01</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 62,
          bottom: 52,
          fontFamily: MONO,
          fontSize: 18,
          letterSpacing: 2,
          color: 'rgba(238,244,251,0.68)',
        }}
      >
        TC 00:{mm}:{ss}:{ff}
      </div>

      {/* Scan line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: scanTop,
          height: 120,
          background: 'linear-gradient(180deg, transparent, rgba(37,194,174,0.08) 60%, rgba(37,194,174,0.24) 98%, transparent)',
          borderBottom: '1px solid rgba(37,194,174,0.28)',
          pointerEvents: 'none',
        }}
      />

      {/* Pertanyaan pembuka singkat di awal, lalu memudar agar pembicara terlihat penuh */}
      {frame >= questionStart && frame <= questionEnd + 5 && (
        <div
          style={{
            position: 'absolute',
            bottom: 126,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: questionAlpha,
            zIndex: 30,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontSize: 17,
              letterSpacing: 5,
              color: 'rgba(238,244,251,0.8)',
              marginBottom: 12,
              opacity: clamp01((frame - questionStart) / 10),
            }}
          >
            SATU PERTANYAAN UNTUK LAB
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
            <div
              style={{
                ...rapP,
                fontSize: 96,
                fontWeight: 900,
                letterSpacing: 4,
                lineHeight: 1,
                color: COLORS.teal,
                textShadow: '0 10px 40px rgba(0,0,0,0.75), 0 0 40px rgba(37,194,174,0.35)',
              }}
            >
              RAPI
            </div>
            <div
              style={{
                opacity: atauP,
                transform: `translateY(${(1 - atauP) * 14}px)`,
                fontSize: 38,
                fontWeight: 700,
                color: 'rgba(238,244,251,0.92)',
                fontStyle: 'italic',
                textShadow: '0 6px 24px rgba(0,0,0,0.75)',
                marginTop: 10,
              }}
            >
              atau
            </div>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div
                style={{
                  ...berP,
                  fontSize: 96,
                  fontWeight: 900,
                  letterSpacing: 3,
                  lineHeight: 1,
                  color: COLORS.coral,
                  textShadow: '0 10px 40px rgba(0,0,0,0.75), 0 0 40px rgba(255,107,94,0.35)',
                }}
              >
                BERANTAKAN?
              </div>
              <div
                style={{
                  width: `${underline * 88}%`,
                  height: 5,
                  borderRadius: 99,
                  marginTop: 10,
                  background: `linear-gradient(90deg, ${COLORS.coral}, ${COLORS.amber})`,
                  boxShadow: '0 0 18px rgba(255,107,94,0.6)',
                }}
              />
            </div>
          </div>
        </div>
      )}

      <div style={{position: 'absolute', inset: 0, background: COLORS.bg, opacity: endFade, zIndex: 120}} />
    </AbsoluteFill>
  );
};
