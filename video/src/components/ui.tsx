import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLORS, FONT, MONO, clamp01, speakerColor, speakerLabel} from '../theme';
import type {VoSceneId} from '../data/voTimings';
import {VO_SCENES} from '../data/voTimings';

type Tone = 'dark' | 'warm' | 'teal';

export const GridBg: React.FC<{
  tone?: Tone;
  grid?: number;
  glowX?: string;
  glowY?: string;
  children?: ReactNode;
}> = ({tone = 'dark', grid = 64, glowX = '72%', glowY = '18%', children}) => {
  const base: Record<Tone, string> = {
    dark: `radial-gradient(1100px 700px at ${glowX} ${glowY}, rgba(37,194,174,0.16), transparent 65%), radial-gradient(900px 700px at 12% 92%, rgba(91,157,255,0.12), transparent 65%), linear-gradient(160deg, #0A1220 0%, #0B1526 45%, #070D18 100%)`,
    warm: `radial-gradient(1100px 700px at ${glowX} ${glowY}, rgba(245,185,66,0.16), transparent 65%), radial-gradient(900px 700px at 10% 95%, rgba(255,107,94,0.10), transparent 65%), linear-gradient(160deg, #141019 0%, #0E1524 50%, #070D18 100%)`,
    teal: `radial-gradient(1200px 760px at ${glowX} ${glowY}, rgba(37,194,174,0.24), transparent 68%), radial-gradient(900px 700px at 8% 96%, rgba(37,194,174,0.10), transparent 65%), linear-gradient(160deg, #06141A 0%, #081722 50%, #060C14 100%)`,
  };
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg, fontFamily: FONT, color: COLORS.text}}>
      <AbsoluteFill style={{background: base[tone]}} />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(148,180,214,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,180,214,0.055) 1px, transparent 1px)`,
          backgroundSize: `${grid}px ${grid}px`,
          maskImage: 'radial-gradient(ellipse 85% 80% at 50% 45%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 80% at 50% 45%, black 40%, transparent 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 92% 88% at 50% 50%, transparent 55%, rgba(3,7,14,0.72) 100%)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

export const EyeMark: React.FC<{size?: number; color?: string}> = ({size = 30, color = COLORS.teal}) => (
  <div
    style={{
      width: size * 1.55,
      height: size,
      borderRadius: '50%',
      border: `2.5px solid ${color}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: size * 0.42,
        height: size * 0.42,
        borderRadius: '50%',
        background: color,
        boxShadow: `0 0 ${size * 0.35}px ${color}`,
      }}
    />
  </div>
);

export const TopChrome: React.FC<{
  section: string;
  index?: string;
  accent?: string;
  frame?: number;
  opacity?: number;
}> = ({section, index, accent = COLORS.teal, frame = 0, opacity = 1}) => {
  const blink = 0.55 + 0.45 * Math.sin(frame / 7);
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 92,
        padding: '26px 54px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 60,
        opacity,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <EyeMark size={24} color={accent} />
        <div>
          <div style={{fontSize: 17, fontWeight: 800, letterSpacing: 3.5, color: COLORS.text}}>
            MATA KEDUA UNTUK LAB
          </div>
          <div style={{fontSize: 12, letterSpacing: 2.4, color: COLORS.muted, marginTop: 3, fontFamily: MONO}}>
            COMPUTER VISION · RAK SEPATU LAB
          </div>
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            fontFamily: MONO,
            letterSpacing: 2,
            color: COLORS.muted,
          }}
        >
          <span style={{width: 8, height: 8, borderRadius: '50%', background: accent, opacity: blink}} />
          REC
        </div>
        <div
          style={{
            padding: '7px 16px',
            borderRadius: 999,
            border: `1px solid ${accent}55`,
            background: `${accent}14`,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 2.2,
            color: accent,
          }}
        >
          {index ? `${index} · ` : ''}
          {section}
        </div>
      </div>
    </div>
  );
};

export const Pill: React.FC<{
  children: ReactNode;
  color?: string;
  filled?: boolean;
  style?: CSSProperties;
  size?: 'sm' | 'md' | 'lg';
}> = ({children, color = COLORS.teal, filled = false, style, size = 'md'}) => {
  const pad = size === 'sm' ? '5px 11px' : size === 'lg' ? '11px 22px' : '8px 16px';
  const fs = size === 'sm' ? 14 : size === 'lg' ? 22 : 17;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: pad,
        borderRadius: 999,
        fontSize: fs,
        fontWeight: 700,
        letterSpacing: 1.2,
        color: filled ? COLORS.bg : color,
        background: filled ? color : `${color}16`,
        border: `1.5px solid ${color}${filled ? '' : '66'}`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const CornerBrackets: React.FC<{
  color?: string;
  inset?: number;
  size?: number;
  thickness?: number;
  style?: CSSProperties;
}> = ({color = 'rgba(238,244,251,0.6)', inset = 26, size = 34, thickness = 3, style}) => {
  const common: CSSProperties = {position: 'absolute', width: size, height: size, borderColor: color, borderStyle: 'solid', borderWidth: 0};
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', ...style}}>
      <div style={{...common, top: inset, left: inset, borderTopWidth: thickness, borderLeftWidth: thickness}} />
      <div style={{...common, top: inset, right: inset, borderTopWidth: thickness, borderRightWidth: thickness}} />
      <div style={{...common, bottom: inset, left: inset, borderBottomWidth: thickness, borderLeftWidth: thickness}} />
      <div style={{...common, bottom: inset, right: inset, borderBottomWidth: thickness, borderRightWidth: thickness}} />
    </div>
  );
};

/** Label/bidang dengan efek kaca gelap. */
export const glass: CSSProperties = {
  background: 'rgba(12, 22, 38, 0.78)',
  border: '1px solid rgba(148, 180, 214, 0.22)',
  borderRadius: 20,
  boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
  backdropFilter: 'blur(8px)',
};

/** Subtitle VO aktif di bagian bawah frame. */
export const Caption: React.FC<{sceneId: VoSceneId; frame: number; bottom?: number}> = ({
  sceneId,
  frame,
  bottom = 22,
}) => {
  const scene = VO_SCENES[sceneId];
  let active = scene.lines[0];
  for (const line of scene.lines) {
    if (frame >= line.startFrame - 2) active = line;
  }
  if (!active) return null;
  const inP = clamp01((frame - (active.startFrame - 2)) / 5);
  const outP = clamp01((active.endFrame + 12 - frame) / 8);
  const opacity = Math.min(inP, outP);
  if (opacity <= 0) return null;
  const accent = speakerColor(active.speaker);
    const avatar = ['raffi','hendrik','riel'].includes(active.speaker) ? active.speaker : null;
    const local = Math.max(0, frame-active.startFrame);
    const expression = local<4 ? 0 : [1,0,1,3,1,0][Math.floor(local/5)%6];
  return (
      <>
      {avatar && <div style={{position:'absolute',left:32,bottom:92,width:215,height:250,
        zIndex:91,opacity,transform:'translateY('+((1-inP)*12)+'px)',pointerEvents:'none',
        display:'flex',alignItems:'flex-end',justifyContent:'center'}}>
        <div style={{position:'absolute',bottom:0,width:170,height:170,borderRadius:'50%',
          background:'radial-gradient(circle at 50% 45%,'+accent+'55,#101c2ce8 72%)',
          border:'2px solid '+accent+'99',boxShadow:'0 8px 24px #0005'}}/>
        <Img src={staticFile('skit/speaker-avatars/'+avatar+'-intact.png')}
          style={{position:'relative',width:165,height:225,objectFit:'contain',objectPosition:'bottom',filter:'drop-shadow(0 4px 5px #0005)'}}/>
        <div style={{position:'absolute',top:0,right:0,width:70,height:70,borderRadius:'50%',
          padding:3,boxSizing:'border-box',background:accent,boxShadow:'0 4px 12px #0006'}}>
          <Img src={staticFile('skit/characters/'+avatar+'/expr_r'+(Math.floor(expression/2)+1)+'c'+(expression%2+1)+'.png')}
            style={{width:'100%',height:'100%',objectFit:'contain',borderRadius:'50%'}}/>
        </div>
        <div style={{position:'absolute',bottom:-13,padding:'5px 14px',borderRadius:9,
          background:'#101c2c',border:'1px solid '+accent+'88',color:accent,
          fontFamily:'Arial, sans-serif',fontWeight:800,fontSize:16,letterSpacing:1.5}}>
          {speakerLabel(avatar)}
        </div>
      </div>}
    <div
      style={{
        position: 'absolute',
          left: avatar ? 245 : 0,
        right: 0,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 90,
        opacity,
        transform: `translateY(${(1 - inP) * 10}px)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 1560,
          display: 'flex',
          alignItems: 'baseline',
          gap: 14,
          padding: '11px 28px 12px',
          borderRadius: 16,
          background: 'rgba(6, 11, 20, 0.82)',
          border: '1px solid rgba(148, 180, 214, 0.18)',
          boxShadow: '0 12px 36px rgba(0,0,0,0.45)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <span style={{fontSize: 17, fontWeight: 800, letterSpacing: 2.2, color: accent, flexShrink: 0}}>
          {speakerLabel(active.speaker)}
        </span>
        <span style={{fontSize: 27, lineHeight: 1.32, fontWeight: 600, color: COLORS.text, textAlign: 'center'}}>
          {active.text}
        </span>
      </div>
    </div>
    </>
  );
};

/** Lower-third nama untuk footage on-cam. */
export const LowerThird: React.FC<{
  frame: number;
  start: number;
  name: string;
  role: string;
  color?: string;
  holdUntil?: number;
}> = ({frame, start, name, role, color = COLORS.teal, holdUntil}) => {
  const p = clamp01((frame - start) / 16);
  const eased = 1 - Math.pow(1 - p, 3);
  const out = holdUntil ? clamp01((holdUntil - frame) / 12) : 1;
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        bottom: 150,
        zIndex: 80,
        opacity: Math.min(eased, out),
        transform: `translateX(${(1 - eased) * -60}px)`,
      }}
    >
      <div style={{display: 'flex', alignItems: 'stretch', gap: 0, filter: 'drop-shadow(0 14px 28px rgba(0,0,0,0.45))'}}>
        <div style={{width: 8, background: color, borderRadius: '6px 0 0 6px'}} />
        <div
          style={{
            background: 'rgba(8, 14, 24, 0.86)',
            padding: '16px 30px 15px 24px',
            borderRadius: '0 12px 12px 0',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(148,180,214,0.16)',
            borderLeft: 'none',
          }}
        >
          <div style={{fontSize: 38, fontWeight: 800, letterSpacing: 1.5, color: COLORS.text, lineHeight: 1.1}}>
            {name}
          </div>
          <div style={{fontSize: 18, letterSpacing: 2.4, color, fontWeight: 700, marginTop: 6}}>{role}</div>
        </div>
      </div>
    </div>
  );
};
