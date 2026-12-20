import {AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, MONO, easeOut} from '../theme';
import {CornerBrackets, LowerThird, Pill, TopChrome} from '../components/ui';

export const S02LatarMasalah: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const chips = [
    {text: 'Masalah berulang', color: COLORS.coral, at: 45},
    {text: 'Butuh sistem, bukan cuma teguran', color: COLORS.amber, at: 420},
    {text: 'Computer Vision', color: COLORS.teal, at: 840},
  ];

  const zoom = interpolate(frame, [0, durationInFrames], [1.01, 1.05]);
  const endFade = interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      {/* Video bagian Raffi penuh beserta suara aslinya */}
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo
          src={staticFile('footage/raffi_latar_belakang.mp4')}
          startFrom={0}
          volume={1.35}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(4,8,16,0.74) 0%, rgba(4,8,16,0.12) 22%, rgba(4,8,16,0.08) 66%, rgba(4,8,16,0.82) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 84% 78% at 50% 44%, transparent 52%, rgba(3,7,14,0.55) 100%)',
        }}
      />

      <CornerBrackets inset={28} size={36} thickness={2.5} color="rgba(238,244,251,0.38)" />
      <TopChrome section="LATAR BELAKANG" index="02" accent={COLORS.amber} frame={frame} />

      <div
        style={{
          position: 'absolute',
          right: 54,
          top: 108,
          fontFamily: MONO,
          fontSize: 16,
          letterSpacing: 2.2,
          color: 'rgba(238,244,251,0.78)',
          display: 'flex',
          gap: 10,
          alignItems: 'center',
          padding: '6px 14px',
          borderRadius: 999,
          background: 'rgba(6,11,20,0.68)',
          border: '1px solid rgba(148,180,214,0.22)',
          zIndex: 62,
        }}
      >
        <span style={{width: 8, height: 8, borderRadius: '50%', background: COLORS.coral}} />
        ON-CAM · RAFFI
      </div>

      {/* Baris chip poin latar belakang (muncul bertahap selama video Raffi) */}
      <div
        style={{
          position: 'absolute',
          top: 108,
          left: 54,
          display: 'flex',
          gap: 12,
          zIndex: 62,
        }}
      >
        {chips.map((chip, i) => {
          const p = easeOut((frame - chip.at) / 14);
          const nextAt = chips[i + 1]?.at ?? durationInFrames + 1;
          const active = frame >= chip.at && frame < nextAt;
          return (
            <div
              key={chip.text}
              style={{
                opacity: p,
                transform: `translateY(${(1 - p) * -10}px)`,
              }}
            >
              <Pill color={chip.color} filled={active} size="md">
                {chip.text}
              </Pill>
            </div>
          );
        })}
      </div>

      <LowerThird
        frame={frame}
        start={14}
        name="Raffi"
        role="Anggota Tim · Pengembang"
        color={COLORS.amber}
        holdUntil={durationInFrames - 30}
      />

      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
    </AbsoluteFill>
  );
};
