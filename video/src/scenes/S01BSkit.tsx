import type {CSSProperties} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {SKIT_TIMELINE} from '../data/skitTimings';
import type {SkitLineTiming} from '../data/skitTimings';
import {COLORS, FONT, MONO, clamp01, datasetImg, easeInOut, easeOut, lerp, rand, speakerColor, speakerLabel} from '../theme';
import {TopChrome, glass} from '../components/ui';

type CharKey = 'hendrik' | 'riel' | 'raffi' | 'pakmul';

type Pos = {x: number; h: number; bottom: number; aspect: number; enterStart: number; enterDur: number; fromDx: number};

const POS: Record<CharKey, Pos> = {
  hendrik: {x: 282, h: 700, bottom: 62, aspect: 527 / 1385, enterStart: 135, enterDur: 34, fromDx: -760},
  riel: {x: 588, h: 690, bottom: 62, aspect: 567 / 1381, enterStart: 1042, enterDur: 38, fromDx: -860},
  raffi: {x: 884, h: 690, bottom: 62, aspect: 487 / 1381, enterStart: 1042, enterDur: 38, fromDx: 860},
  pakmul: {x: 1264, h: 742, bottom: 44, aspect: 607 / 1925, enterStart: 328, enterDur: 30, fromDx: 660},
};

const EXPR_SPRITE: Record<CharKey, Record<string, string>> = {
  hendrik: {
    neutral: 'r1c1',
    confident: 'r3c1',
    shocked: 'r1c2',
    embarrassed: 'r2c1',
    worried: 'r2c2',
    thinking: 'r3c2',
    determined: 'r3c1',
  },
  pakmul: {
    neutral: 'r1c1',
    tired: 'r1c2',
    disappointed: 'r1c2',
    firm: 'r2c1',
    thinking: 'r2c2',
    warm: 'r3c2',
    inspired: 'r3c1',
  },
  riel: {
    neutral: 'r1c1',
    curious: 'r1c2',
    happy: 'r2c2',
    thinking: 'r2c1',
    confident: 'r3c1',
    worried: 'r3c2',
  },
  raffi: {
    neutral: 'r1c1',
    curious: 'r2c1',
    skeptical: 'r2c1',
    thinking: 'r3c2',
    happy: 'r2c2',
    determined: 'r3c1',
    warm: 'r2c2',
    confident: 'r3c1',
  },
};

const EXPR_SCHEDULE: Record<CharKey, Array<[number, string]>> = {
  hendrik: [
    [135, 'confident'],
    [601, 'shocked'],
    [715, 'embarrassed'],
    [811, 'worried'],
    [1618, 'determined'],
  ],
  pakmul: [
    [328, 'tired'],
    [601, 'firm'],
    [944, 'thinking'],
    [1234, 'warm'],
    [1404, 'inspired'],
    [1663, 'warm'],
  ],
  riel: [
    [1042, 'neutral'],
    [1234, 'happy'],
    [1618, 'confident'],
    [1772, 'happy'],
  ],
  raffi: [
    [1042, 'neutral'],
    [1356, 'curious'],
    [1404, 'thinking'],
    [1618, 'happy'],
    [1772, 'determined'],
    [1809, 'warm'],
  ],
};

const BEAT_LABEL: Record<number, string> = {
  1: 'ESTABLISHING',
  2: 'HENDRIK MASUK',
  3: 'PAK MULAB & TELEPON',
  4: 'TEGURAN & NASIHAT',
  5: 'PENUGASAN',
  6: 'TRANSISI KE RAFFI',
};

const LINES = SKIT_TIMELINE.lines;
const LAST_LINE_FRAME = 1812;

const currentBeat = (frame: number) => {
  for (const beat of SKIT_TIMELINE.beats) {
    if (frame >= beat.fromFrame && frame < beat.fromFrame + beat.durationInFrames) return beat.id;
  }
  return 6;
};

const getActiveLine = (frame: number): SkitLineTiming | null => {
  let active: SkitLineTiming | null = null;
  for (const line of LINES) {
    if (frame >= line.fromFrame - 2 && frame <= line.fromFrame + line.durationInFrames + 3) {
      active = line;
    }
  }
  return active;
};

const exprAt = (char: CharKey, frame: number): {expr: string; since: number} => {
  const schedule = EXPR_SCHEDULE[char];
  let expr = schedule[0][1];
  let since = schedule[0][0];
  for (const [from, value] of schedule) {
    if (frame >= from) {
      expr = value;
      since = from;
    }
  }
  return {expr, since};
};

const ShoeSvg: React.FC<{size?: number}> = ({size = 96}) => (
  <svg width={size} height={size * 0.54} viewBox="0 0 96 52" style={{overflow: 'visible'}}>
    <path
      d="M6 34 C8 24 18 20 28 20 L42 20 C48 26 58 30 70 30 L86 30 C91 30 93 34 92 38 L90 42 L8 42 C4 42 4 38 6 34 Z"
      fill="#F8FAFC"
      stroke="#1E293B"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path d="M42 20 C48 26 58 30 70 30 L86 30 C91 30 93 34 92 38 L40 38 Z" fill="#E2E8F0" opacity="0.7" />
    <path d="M6 40 L91 40 L90 45 C89 47 87 48 84 48 L11 48 C8 48 6 46 6 44 Z" fill="#FF6B5E" stroke="#1E293B" strokeWidth="2.2" />
    <path d="M32 22 L38 16 M40 25 L46 19 M48 28 L54 22" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M68 47 L79 47" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
  </svg>
);

/** Badan karakter + bayangan + label nama. */
const Character: React.FC<{char: CharKey; frame: number; activeSpeaker: CharKey | null}> = ({char, frame, activeSpeaker}) => {
  const pos = POS[char];
  if (frame < pos.enterStart) return null;
  const w = pos.h * pos.aspect;
  const top = 1080 - pos.bottom - pos.h;
  const p = easeOut((frame - pos.enterStart) / pos.enterDur);
  const entering = frame < pos.enterStart + pos.enterDur;
  const dx = pos.fromDx * (1 - p);
  const walkBob = entering ? -Math.abs(Math.sin((frame - pos.enterStart) * 0.36)) * 18 : 0;
  const idle = Math.sin(frame / 23 + pos.x * 0.01) * 3;
  const isActive = activeSpeaker === char;
  const isB6 = frame >= LAST_LINE_FRAME;
  const dim = isB6 ? 0.35 : isActive ? 1 : 0.86;
  const scale = isActive ? 1.035 : 1;
  const {expr, since} = exprAt(char, frame);
  const sprite = EXPR_SPRITE[char][expr] ?? EXPR_SPRITE[char].neutral;
  const badgeShow = isActive || frame - since < 46;
  const badgePop = clamp01((frame - since) / 8);
  const accent = speakerColor(char);

  return (
    <>
      {/* Bayangan lantai */}
      <div
        style={{
          position: 'absolute',
          left: pos.x - 115 + dx,
          top: 1002,
          width: 230,
          height: 42,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(15,23,42,0.42), transparent 70%)',
          opacity: p,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: pos.x - w / 2 + dx,
          top,
          width: w,
          height: pos.h,
          transform: `translateY(${idle + walkBob}px) scale(${scale})`,
          transformOrigin: '50% 100%',
          opacity: p * dim,
          filter: isActive ? 'drop-shadow(0 18px 26px rgba(0,0,0,0.35))' : undefined,
        }}
      >
        <Img
          src={staticFile(`skit/characters/${char}/body.png`)}
          style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%'}}
        />
      </div>

      {/* Label nama */}
      <div
        style={{
          position: 'absolute',
          left: pos.x - 78 + dx,
          top: 1024,
          width: 156,
          textAlign: 'center',
          padding: '5px 0',
          borderRadius: 999,
          background: 'rgba(7,13,24,0.78)',
          border: `1px solid ${accent}66`,
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: 2.2,
          color: accent,
          opacity: p,
          zIndex: 25,
        }}
      >
        {char === 'pakmul' ? 'PAK MULAB' : char.toUpperCase()}
      </div>

      {/* Badge ekspresi */}
      <div
        style={{
          position: 'absolute',
          left: pos.x + (char === 'pakmul' ? 46 : 54) + dx,
          top: top - 22,
          width: 124,
          height: 124,
          borderRadius: '50%',
          overflow: 'hidden',
          border: `3px solid ${isActive ? accent : 'rgba(255,255,255,0.7)'}`,
          boxShadow: `0 10px 28px rgba(0,0,0,0.35), 0 0 0 6px ${isActive ? `${accent}22` : 'transparent'}`,
          opacity: p * (badgeShow ? 1 : 0),
          transform: `scale(${0.72 + 0.28 * badgePop}) translateY(${isActive ? 0 : -8}px)`,
          transformOrigin: '50% 100%',
          zIndex: 32,
          background: '#DBE7F5',
        }}
      >
        <Img
          src={staticFile(`skit/characters/${char}/expr_${sprite}.png`)}
          style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.05)'}}
        />
      </div>
    </>
  );
};

/** Gelembung dialog di atas kepala pembicara. */
const SpeechBubble: React.FC<{line: SkitLineTiming; frame: number}> = ({line, frame}) => {
  const char = line.speaker as CharKey;
  if (!(char in POS)) return null;
  const pos = POS[char];
  const width = char === 'pakmul' ? 486 : 446;
  const left = Math.min(1456, Math.max(26, pos.x - width / 2));
  const inP = clamp01((frame - (line.fromFrame - 2)) / 5);
  const outP = clamp01((line.fromFrame + line.durationInFrames + 5 - frame) / 4);
  const opacity = Math.min(inP, outP);
  const accent = speakerColor(char);
  const tailLeft = Math.min(width - 60, Math.max(36, pos.x - left - 12));

  return (
    <div
      style={{
        position: 'absolute',
        left,
        bottom: char === 'pakmul' ? 812 : 788,
        width,
        opacity,
        transform: `translateY(${(1 - inP) * 10}px) scale(${0.96 + 0.04 * inP})`,
        transformOrigin: `${pos.x - left}px 100%`,
        zIndex: 45,
      }}
    >
      <div
        style={{
          position: 'relative',
          background: '#FBF8F1',
          color: COLORS.ink,
          borderRadius: 22,
          padding: '15px 22px 16px',
          border: `2.5px solid ${accent}`,
          boxShadow: '0 18px 40px rgba(0,0,0,0.38)',
          fontFamily: FONT,
        }}
      >
        <div style={{fontSize: 14, fontWeight: 800, letterSpacing: 2, color: accent, marginBottom: 4}}>
          {speakerLabel(char)}
        </div>
        <div style={{fontSize: 25, fontWeight: 600, lineHeight: 1.32}}>{line.text}</div>
        <div
          style={{
            position: 'absolute',
            left: tailLeft,
            bottom: -13,
            width: 22,
            height: 22,
            background: '#FBF8F1',
            borderRight: `2.5px solid ${accent}`,
            borderBottom: `2.5px solid ${accent}`,
            transform: 'rotate(45deg)',
          }}
        />
      </div>
    </div>
  );
};

/** Kartu chat dari dosen lain (HP). */
const ChatCard: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  if (frame < 340 || frame > 592) return null;
  const s = spring({frame: frame - 340, fps, config: {damping: 16, mass: 0.7, stiffness: 130}});
  const out = interpolate(frame, [574, 592], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const replyIn = clamp01((frame - 507) / 10);
  const readP = clamp01((frame - 516) / 8);
  return (
    <div
      style={{
        position: 'absolute',
        left: 1498,
        top: 152,
        width: 372,
        opacity: s * out,
        transform: `translateX(${(1 - s) * 80}px)`,
        zIndex: 48,
        borderRadius: 22,
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        border: '1px solid rgba(148,180,214,0.28)',
        background: '#F3F0EA',
        color: COLORS.ink,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '13px 18px',
          background: '#132033',
          color: COLORS.text,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `${COLORS.coral}30`,
            color: COLORS.coral,
            fontWeight: 800,
            fontSize: 17,
          }}
        >
          DL
        </div>
        <div style={{flex: 1}}>
          <div style={{fontSize: 17, fontWeight: 800, letterSpacing: 0.6}}>Dosen Lain</div>
          <div style={{fontSize: 13, color: COLORS.teal, marginTop: 1}}>● online · via chat</div>
        </div>
        <div style={{fontFamily: MONO, fontSize: 13, color: COLORS.muted}}>07:46</div>
      </div>
      <div style={{padding: '16px 16px 18px', display: 'flex', flexDirection: 'column', gap: 10, minHeight: 210}}>
        <div
          style={{
            alignSelf: 'flex-start',
            maxWidth: '92%',
            background: '#FFFFFF',
            borderRadius: '16px 16px 16px 4px',
            padding: '12px 15px',
            fontSize: 21,
            lineHeight: 1.35,
            fontWeight: 600,
            boxShadow: '0 4px 14px rgba(15,23,42,0.08)',
            border: '1px solid rgba(15,23,42,0.08)',
          }}
        >
          Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan.
          <div style={{fontSize: 12, color: COLORS.dim, textAlign: 'right', marginTop: 5, fontWeight: 600}}>07:45</div>
        </div>
        <div
          style={{
            alignSelf: 'flex-end',
            background: COLORS.teal,
            color: '#05201D',
            borderRadius: '16px 16px 4px 16px',
            padding: '11px 15px',
            fontSize: 21,
            fontWeight: 700,
            opacity: replyIn,
            transform: `translateY(${(1 - replyIn) * 8}px)`,
          }}
        >
          Iya, Bu. Saya tangani.
          <div style={{fontSize: 12, textAlign: 'right', marginTop: 4, opacity: 0.75}}>
            {readP >= 1 ? '✓✓ terkirim' : 'mengirim…'}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Kartu misi kelompok di sisi kanan panggung. */
const MissionCard: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  if (frame < 1232) return null;
  const s = spring({frame: frame - 1232, fps, config: {damping: 16, mass: 0.7, stiffness: 120}});
  const items: Array<{label: string; at: number; color: string; icon: string}> = [
    {label: 'Kamera', at: 1406, color: COLORS.blue, icon: '◉'},
    {label: 'AI', at: 1478, color: COLORS.teal, icon: '✦'},
    {label: 'Notifikasi', at: 1552, color: COLORS.amber, icon: '▲'},
  ];
  const stamp = clamp01((frame - 1622) / 9);
  const dataChip = clamp01((frame - 1778) / 9);
  return (
    <div
      style={{
        position: 'absolute',
        left: 1496,
        top: 144,
        width: 380,
        opacity: s,
        transform: `translateY(${(1 - s) * -24}px) scale(${0.94 + 0.06 * s})`,
        transformOrigin: '100% 0%',
        zIndex: 48,
        ...glass,
        padding: '19px 21px 20px',
        background: 'rgba(10, 19, 33, 0.92)',
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.4, color: COLORS.teal}}>MISSION CARD</div>
        <div
          style={{
            padding: '4px 11px',
            borderRadius: 999,
            background: `${COLORS.amber}20`,
            color: COLORS.amber,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 1.2,
          }}
        >
          KELOMPOK PSD
        </div>
      </div>
      <div style={{fontSize: 27, fontWeight: 800, lineHeight: 1.18, marginTop: 10, color: COLORS.text}}>
        Sistem pemantau
        <br />
        rak sepatu lab
      </div>
      <div style={{height: 1, background: 'rgba(148,180,214,0.2)', margin: '14px 0 12px'}} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 9}}>
        {items.map((item) => {
          const p = clamp01((frame - item.at) / 10);
          return (
            <div
              key={item.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: '8px 11px',
                borderRadius: 12,
                background: p > 0 ? `${item.color}14` : 'rgba(148,180,214,0.06)',
                border: `1px solid ${p > 0 ? `${item.color}55` : 'rgba(148,180,214,0.14)'}`,
                opacity: 0.45 + 0.55 * p,
                transform: `translateX(${(1 - p) * 14}px)`,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `${item.color}22`,
                  color: item.color,
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                {item.icon}
              </div>
              <div style={{fontSize: 21, fontWeight: 700, color: COLORS.text, flex: 1}}>{item.label}</div>
              {p > 0.7 && <div style={{color: item.color, fontSize: 19, fontWeight: 800}}>✓</div>}
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '9px 12px',
          borderRadius: 12,
          background: `${COLORS.teal}12`,
          border: `1px solid ${COLORS.teal}44`,
          fontSize: 16,
          fontWeight: 700,
          color: COLORS.teal,
          opacity: 0.5 + 0.5 * clamp01((frame - 1240) / 10),
        }}
      >
        <span style={{fontSize: 18}}>✓</span> Bukan hukuman — ini kepercayaan.
      </div>
      <div
        style={{
          marginTop: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: Math.max(stamp, dataChip),
        }}
      >
        <div
          style={{
            padding: '8px 13px',
            borderRadius: 10,
            border: `2px solid ${COLORS.amber}`,
            color: COLORS.amber,
            fontWeight: 900,
            fontSize: 19,
            letterSpacing: 1.2,
            transform: `rotate(-3deg) scale(${0.7 + 0.3 * stamp})`,
            opacity: stamp,
          }}
        >
          KAMI SANGGUP, PAK!
        </div>
        <div
          style={{
            padding: '8px 12px',
            borderRadius: 10,
            background: COLORS.teal,
            color: '#05201D',
            fontWeight: 900,
            fontSize: 18,
            letterSpacing: 1,
            opacity: dataChip,
            transform: `translateY(${(1 - dataChip) * 8}px)`,
          }}
        >
          → MULAI DARI DATA
        </div>
      </div>
    </div>
  );
};

/** Overlay establishing & transisi B6 (rak + grid dataset). */
const RackOverlay: React.FC<{mode: 'intro' | 'outro'; frame: number}> = ({mode, frame}) => {
  if (mode === 'intro') {
    const zoom = interpolate(frame, [0, 138], [1.16, 1.02], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const titleP = clamp01((frame - 12) / 16);
    const line2P = clamp01((frame - 26) / 16);
    const pillP = clamp01((frame - 2) / 10);
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: '#0A1220'}}>
        <AbsoluteFill style={{transform: `scale(${zoom})`}}>
          <Img src={staticFile('backgrounds/shoe_rack_messy.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(5,10,18,0.72) 0%, rgba(5,10,18,0.32) 36%, rgba(5,10,18,0.55) 68%, rgba(5,10,18,0.9) 100%)',
          }}
        />
        <AbsoluteFill
          style={{background: 'radial-gradient(ellipse 80% 70% at 30% 40%, transparent 40%, rgba(4,8,14,0.6) 100%)'}}
        />
        <div style={{position: 'absolute', left: 112, top: 214}}>
          <div
            style={{
              ...glass,
              display: 'inline-flex',
              padding: '8px 16px',
              borderRadius: 999,
              fontFamily: MONO,
              fontSize: 16,
              letterSpacing: 2.6,
              color: COLORS.teal,
              opacity: pillP,
            }}
          >
            SKIT ANIMASI · FULL AI · LAB SISTER
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 122,
              lineHeight: 1.0,
              fontWeight: 900,
              letterSpacing: 2,
              color: COLORS.text,
              textShadow: '0 14px 40px rgba(0,0,0,0.65)',
              opacity: titleP,
              transform: `translateY(${(1 - titleP) * 28}px)`,
            }}
          >
            SATU RAK,
          </div>
          <div
            style={{
              fontSize: 122,
              lineHeight: 1.06,
              fontWeight: 900,
              letterSpacing: 2,
              color: COLORS.coral,
              textShadow: '0 14px 40px rgba(0,0,0,0.65)',
              opacity: line2P,
              transform: `translateY(${(1 - line2P) * 28}px)`,
            }}
          >
            SATU PELAJARAN.
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 28,
              fontWeight: 600,
              color: 'rgba(238,244,251,0.86)',
              opacity: line2P,
              letterSpacing: 0.6,
            }}
          >
            Pagi di Lab Sister. Rak sepatu sudah menunggu.
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 112,
            bottom: 64,
            fontFamily: MONO,
            fontSize: 17,
            letterSpacing: 2.4,
            color: 'rgba(238,244,251,0.62)',
          }}
        >
          RAK SEPATU · LAB SISTER · 07:42 WIB
        </div>
      </AbsoluteFill>
    );
  }

  // Outro B6: push-in rak + mosaik dataset
  const local = frame - LAST_LINE_FRAME; // 0..104
  const zoom = 1 + easeInOut(clamp01(local / 100)) * 0.55;
  const mosaicP = clamp01((local - 18) / 62);
  const line = LINES[LINES.length - 1];
  const flash = clamp01((local - 92) / 12);
  const cols = 8;
  const rows = 5;
  return (
    <AbsoluteFill style={{background: '#070D18', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '52% 58%'}}>
        <Img src={staticFile('backgrounds/shoe_rack_messy.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(6,11,20,0.5)'}} />
      <AbsoluteFill style={{opacity: mosaicP}}>
        {Array.from({length: cols * rows}).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const tw = 1920 / cols;
          const th = 1080 / rows;
          const delay = (Math.abs(c - 3.5) + Math.abs(r - 2)) * 4.2;
          const p = clamp01((local - 18 - delay) / 26);
          const conds = ['orig', 'lowres', 'esp32', 'night', 'esp32_night'];
          const cond = conds[(i + Math.floor(i / cols)) % conds.length];
          const idx = (i * 5 + 3) % 36;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: c * tw,
                top: r * th,
                width: tw + 1,
                height: th + 1,
                opacity: p,
                transform: `scale(${0.82 + 0.18 * p})`,
                overflow: 'hidden',
                border: '1px solid rgba(7,13,24,0.75)',
                background: '#0B1526',
              }}
            >
              <Img src={staticFile(datasetImg(cond, idx))} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              <div style={{position: 'absolute', inset: 0, background: 'rgba(7,13,24,0.24)'}} />
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 70% 62% at 50% 46%, rgba(6,12,22,0.78) 0%, rgba(6,12,22,0.5) 55%, rgba(6,12,22,0.2) 100%)',
          opacity: mosaicP,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 150,
          textAlign: 'center',
          opacity: mosaicP,
        }}
      >
        <div style={{fontFamily: MONO, fontSize: 19, letterSpacing: 5, color: COLORS.teal}}>DARI SATU RAK BERANTAKAN</div>
        <div style={{fontSize: 68, fontWeight: 900, letterSpacing: 2, color: COLORS.text, marginTop: 10, textShadow: '0 10px 34px rgba(0,0,0,0.7)'}}>
          MENJADI DATA YANG BELAJAR
        </div>
      </div>

      {/* Subtitle baris terakhir */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 46,
          display: 'flex',
          justifyContent: 'center',
          opacity: clamp01((local - 2) / 6),
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 14,
            padding: '14px 32px 15px',
            borderRadius: 18,
            background: 'rgba(6,11,20,0.86)',
            border: `1.5px solid ${COLORS.amber}55`,
            fontSize: 32,
            fontWeight: 600,
            color: COLORS.text,
          }}
        >
          <span style={{fontSize: 18, fontWeight: 800, letterSpacing: 2.2, color: COLORS.amber}}>RAFFI</span>
          {line.text}
        </div>
      </div>
      <AbsoluteFill style={{background: '#EAF7F5', opacity: flash * 0.75}} />
    </AbsoluteFill>
  );
};

export const S01BSkit: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beat = currentBeat(frame);
  const activeLine = getActiveLine(frame);
  const activeSpeaker =
    activeLine && activeLine.speaker !== 'dosenlain' ? (activeLine.speaker as CharKey) : null;

  // Transisi B1 → panggung lab
  const stageIn = clamp01((frame - 112) / 28);
  const stageZoom = interpolate(frame, [0, 1917], [1.06, 1.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const stageActive = frame >= 110 && frame < LAST_LINE_FRAME;

  // Sepatu ditendang Hendrik
  const kickStart = 150;
  const kickDur = 36;
  const kickT = clamp01((frame - kickStart) / kickDur);
  const shoeX = lerp(390, 1118, kickT);
  const shoeY = 986 - 370 * Math.sin(Math.PI * kickT);
  const shoeRot = 720 * kickT + 12;
  const shoeLanded = frame >= kickStart + kickDur;
  const shoeHalo = frame >= 602 && frame <= 720 ? 0.55 + 0.45 * Math.sin((frame - 602) / 3.2) : 0;
  const dust = clamp01(1 - Math.abs(frame - (kickStart + kickDur)) / 10);

  // Efek suara
  const sfx = [
    {at: 110, file: 'whoosh.wav', vol: 0.32, dur: 26},
    {at: 150, file: 'whoosh.wav', vol: 0.4, dur: 26},
    {at: 342, file: 'pop.wav', vol: 0.5, dur: 10},
    {at: 504, file: 'pop.wav', vol: 0.34, dur: 10},
    {at: 1042, file: 'whoosh.wav', vol: 0.3, dur: 28},
    {at: 1234, file: 'ding.wav', vol: 0.32, dur: 40},
    {at: 1620, file: 'success.wav', vol: 0.34, dur: 34},
    {at: 1812, file: 'whoosh.wav', vol: 0.45, dur: 26},
    {at: 1830, file: 'riser.wav', vol: 0.22, dur: 36},
  ];

  const bubbleLine = activeLine && activeLine.speaker !== 'dosenlain' && frame < LAST_LINE_FRAME ? activeLine : null;

  const stageStyle: CSSProperties = {
    opacity: stageIn,
    overflow: 'hidden',
  };

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, overflow: 'hidden'}}>
      {/* Panggung utama Lab Sister */}
      <AbsoluteFill style={stageStyle}>
        <AbsoluteFill style={{transform: `scale(${stageZoom})`, transformOrigin: '55% 62%'}}>
          <Img src={staticFile('backgrounds/lab_sister_bg.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        {/* Scrim atas untuk keterbacaan TopChrome + hangat pagi + vignette */}
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(7,13,24,0.68) 0%, rgba(7,13,24,0.34) 11%, rgba(255,214,150,0.08) 22%, transparent 32%, transparent 72%, rgba(7,13,24,0.62) 100%)',
          }}
        />
        <AbsoluteFill
          style={{background: 'radial-gradient(ellipse 86% 80% at 50% 42%, transparent 55%, rgba(7,13,24,0.55) 100%)'}}
        />

        {/* Sepatu yang ditendang */}
        {stageActive && frame >= kickStart && frame < LAST_LINE_FRAME && (
          <>
            <div
              style={{
                position: 'absolute',
                left: shoeX - 48,
                top: shoeY - 26,
                width: 96,
                height: 52,
                transform: `rotate(${shoeRot}deg)`,
                zIndex: 30,
                filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.25))',
              }}
            >
              <ShoeSvg />
            </div>
            {shoeLanded && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    left: 1118 - 44,
                    top: 968,
                    width: 88,
                    height: 16,
                    borderRadius: '50%',
                    background: 'radial-gradient(ellipse, rgba(15,23,42,0.4), transparent 70%)',
                    zIndex: 29,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 1118 - 70 - (1 - dust) * 30,
                    top: 930 - (1 - dust) * 16,
                    width: 140,
                    height: 62,
                    borderRadius: '50%',
                    border: `2px solid rgba(15,23,42,${0.35 * dust})`,
                    opacity: dust,
                    zIndex: 31,
                  }}
                />
              </>
            )}
            {shoeHalo > 0 && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    left: 1118 - 86,
                    top: 928,
                    width: 172,
                    height: 86,
                    borderRadius: '50%',
                    border: `3px solid ${COLORS.coral}`,
                    boxShadow: `0 0 22px ${COLORS.coral}88`,
                    opacity: shoeHalo,
                    zIndex: 31,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 1118 - 60,
                    top: 856,
                    padding: '5px 13px',
                    borderRadius: 999,
                    background: COLORS.coral,
                    color: '#2A0907',
                    fontSize: 16,
                    fontWeight: 800,
                    letterSpacing: 1.2,
                    opacity: shoeHalo,
                    zIndex: 32,
                  }}
                >
                  SEPATU DI LANTAI
                </div>
              </>
            )}
          </>
        )}

        {/* Karakter */}
        {(['hendrik', 'riel', 'raffi', 'pakmul'] as CharKey[]).map((char) => (
          <Character key={char} char={char} frame={frame} activeSpeaker={activeSpeaker} />
        ))}

        {/* UI kartu */}
        <ChatCard frame={frame} fps={fps} />
        <MissionCard frame={frame} fps={fps} />

        {/* Gelembung dialog */}
        {bubbleLine && <SpeechBubble line={bubbleLine} frame={frame} />}

        {/* Beat progress strip bawah */}
        <div
          style={{
            position: 'absolute',
            left: 54,
            top: 104,
            display: 'flex',
            gap: 8,
            alignItems: 'center',
            zIndex: 50,
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((b) => (
            <div
              key={b}
              style={{
                width: b === beat ? 46 : 16,
                height: 6,
                borderRadius: 99,
                background: b === beat ? COLORS.teal : b < beat ? `${COLORS.teal}77` : 'rgba(148,180,214,0.28)',
              }}
            />
          ))}
        </div>
      </AbsoluteFill>

      {/* Establishing B1 (crossfade ke panggung saat karakter mulai masuk) */}
      {frame < 138 && (
        <AbsoluteFill style={{opacity: 1 - clamp01((frame - 102) / 34)}}>
          <RackOverlay mode="intro" frame={frame} />
        </AbsoluteFill>
      )}

      {/* Transisi B6 */}
      {frame >= LAST_LINE_FRAME && <RackOverlay mode="outro" frame={frame} />}

      <TopChrome section={`SKIT · ${BEAT_LABEL[beat]}`} index="S01B" frame={frame} accent={COLORS.teal} />

      {/* SFX */}
      {sfx.map((item, i) => (
        <Sequence key={`sfx-${i}`} from={item.at} durationInFrames={item.dur}>
          
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
