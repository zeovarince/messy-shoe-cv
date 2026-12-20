import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {VO_SCENES} from '../data/voTimings';
import {COLORS, FONT, MONO, clamp01} from '../theme';
import {Caption, GridBg, TopChrome, glass} from '../components/ui';
import {Lens3D} from '../components/Lens3D';

const S = VO_SCENES.S03;
const l2 = S.lineById.s03_l2;
const l3 = S.lineById.s03_l3;
const l4 = S.lineById.s03_l4;

const CARDS = [
  {
    no: '01',
    title: 'Akurasi',
    sub: 'Membedakan rapi vs berantakan',
    tag: 'Model klasifikasi akurat',
    color: COLORS.teal,
    at: l2.startFrame,
  },
  {
    no: '02',
    title: 'Tangguh',
    sub: 'ESP32-CAM · low-res · blur · gelap',
    tag: 'Tetap andal di kamera sederhana',
    color: COLORS.amber,
    at: l3.startFrame,
  },
  {
    no: '03',
    title: 'Terintegrasi',
    sub: 'Kamera → deteksi → notifikasi',
    tag: 'Masuk ke sistem pemantauan lab',
    color: COLORS.blue,
    at: l4.startFrame,
  },
] as const;

const IconTarget: React.FC<{color: string}> = ({color}) => (
  <svg width="76" height="76" viewBox="0 0 76 76" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
    <circle cx="38" cy="38" r="28" />
    <circle cx="38" cy="38" r="15" />
    <circle cx="38" cy="38" r="4" fill={color} />
    <path d="M38 2v12M38 62v12M2 38h12M62 38h12" />
  </svg>
);

const IconCamera: React.FC<{color: string}> = ({color}) => (
  <Lens3D width={96} height={88} color={color} />
);

const IconNetwork: React.FC<{color: string}> = ({color}) => (
  <svg width="86" height="76" viewBox="0 0 86 76" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="8" y="12" width="48" height="34" rx="6" />
    <path d="M24 60h16M32 46v14" />
    <circle cx="68" cy="20" r="9" />
    <path d="M68 29v14M68 43l-10 12M68 43l10 12" />
  </svg>
);

export const S03Tujuan: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const endFade = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const headerP = clamp01(frame / 14);

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <GridBg tone="teal" glowX="50%" glowY="36%">
        <div
          style={{
            position: 'absolute',
            top: 112,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: headerP,
            transform: `translateY(${(1 - headerP) * 14}px)`,
          }}
        >
          <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: 5, color: COLORS.teal, fontWeight: 700}}>
            SETELAH MASALAHNYA JELAS
          </div>
          <div style={{fontSize: 64, fontWeight: 900, letterSpacing: 1, color: COLORS.text, marginTop: 8}}>
            Tiga Tujuan Proyek
          </div>
        </div>

        {/* Tiga kartu */}
        {CARDS.map((card, i) => {
          const s = spring({frame: frame - card.at, fps, config: {damping: 15, mass: 0.75, stiffness: 105}});
          const nextAt = i < CARDS.length - 1 ? CARDS[i + 1].at : durationInFrames + 1;
          const isActive = frame >= card.at && frame < nextAt;
          const dim = frame >= card.at && !isActive && frame < CARDS[CARDS.length - 1].at + 20 ? 0.8 : 1;
          const left = 110 + i * 570;
          const Icon = i === 0 ? IconTarget : i === 1 ? IconCamera : IconNetwork;
          const numberP = clamp01((frame - card.at - 4) / 22);
          const ruleP = clamp01((frame - card.at - 8) / 20);
          return (
            <div
              key={card.no}
              style={{
                position: 'absolute',
                left,
                top: 282,
                width: 530,
                height: 570,
                opacity: Math.min(1, s * 1.3) * dim,
                transform: `translateY(${(1 - s) * 56}px) scale(${isActive ? 1.025 : 1})`,
                transformOrigin: '50% 100%',
              }}
            >
              <div
                style={{
                  ...glass,
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  padding: '36px 36px',
                  boxSizing: 'border-box',
                  border: `2px solid ${isActive ? card.color : 'rgba(148,180,214,0.22)'}`,
                  boxShadow: isActive ? `0 26px 70px rgba(0,0,0,0.45), 0 0 0 4px ${card.color}22` : glass.boxShadow,
                  background: 'rgba(12, 22, 38, 0.9)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    right: 22,
                    top: -22,
                    fontFamily: MONO,
                    fontSize: 190,
                    fontWeight: 800,
                    color: card.color,
                    opacity: 0.1,
                    lineHeight: 1,
                  }}
                >
                  {card.no}
                </div>
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div
                    style={{
                      width: 116,
                      height: 116,
                      borderRadius: 26,
                      background: `${card.color}18`,
                      border: `1.5px solid ${card.color}55`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon color={card.color} />
                  </div>
                  <div
                    style={{
                      padding: '7px 15px',
                      borderRadius: 999,
                      background: `${card.color}18`,
                      color: card.color,
                      fontSize: 17,
                      fontWeight: 800,
                      letterSpacing: 1.8,
                    }}
                  >
                    TUJUAN {card.no}
                  </div>
                </div>
                <div style={{marginTop: 28, fontFamily: MONO, fontSize: 19, letterSpacing: 3, color: card.color, fontWeight: 700}}>
                  {card.no}
                </div>
                <div style={{fontSize: 54, fontWeight: 900, letterSpacing: 0.5, color: COLORS.text, lineHeight: 1.05, marginTop: 6}}>
                  {card.title}
                </div>
                <div style={{width: `${ruleP * 100}%`, height: 4, borderRadius: 99, background: card.color, margin: '18px 0 18px', maxWidth: 120}} />
                <div style={{fontSize: 26, fontWeight: 600, lineHeight: 1.35, color: COLORS.text}}>{card.sub}</div>
                <div style={{fontSize: 19, color: COLORS.muted, marginTop: 12, lineHeight: 1.4}}>{card.tag}</div>
                <div
                  style={{
                    position: 'absolute',
                    left: 36,
                    right: 36,
                    bottom: 28,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontFamily: MONO,
                    fontSize: 15,
                    letterSpacing: 1.6,
                    color: COLORS.dim,
                  }}
                >
                  <span>0{i + 1} / 03</span>
                  <span style={{opacity: numberP}}>{isActive ? '● SEDANG DIBAHAS' : '✓ SIAP'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </GridBg>

      <TopChrome section="TUJUAN" index="03" accent={COLORS.amber} frame={frame} />
      <AbsoluteFill style={{background: COLORS.bg, opacity: endFade, zIndex: 100}} />
      <Caption sceneId="S03" frame={frame} />

      <Sequence from={l2.startFrame} durationInFrames={12}>
        
      </Sequence>
      <Sequence from={l3.startFrame} durationInFrames={12}>
        
      </Sequence>
      <Sequence from={l4.startFrame} durationInFrames={12}>
        
      </Sequence>
    </AbsoluteFill>
  );
};
