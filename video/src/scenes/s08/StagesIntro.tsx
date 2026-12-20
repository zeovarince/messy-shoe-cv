import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Pill, glass} from '../../components/ui';
import {COLORS, FONT, MONO, clamp01, easeOut} from '../../theme';
import {CameraIcon, FADE, S08, StageHeader, UploadIcon, WarningIcon} from './shared';

/* =====================================================================
   TAHAP 1 — Dua rekaman asli: demo webcam + demo upload (0..212)
   ===================================================================== */

const S1 = {
  top: 186,
  cardW: 700,
  headH: 46,
  videoH: 364,
  cardH: 410,
  ax: 48,
  bx: 772,
  sx: 1496,
  sw: 376,
};

const FLOW_STEPS: Array<{n: string; title: string; sub: string; color: string}> = [
  {n: '01', title: 'Input', sub: 'Unggah foto atau jepret dari kamera', color: COLORS.blue},
  {n: '02', title: 'Preprocessing', sub: 'Resize 224×224 & normalisasi piksel', color: COLORS.blue},
  {n: '03', title: 'Model YOLOv8n-cls', sub: 'Klasifikasi rapi / berantakan', color: COLORS.teal},
  {n: '04', title: 'Hasil', sub: 'Label + confidence tampil di layar', color: COLORS.amber},
];

const CardShell: React.FC<{
  left: number;
  title: string;
  sub: string;
  icon: ReactNode;
  children: ReactNode;
}> = ({left, title, sub, icon, children}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top: S1.top,
      width: S1.cardW,
      height: S1.cardH,
      borderRadius: 18,
      overflow: 'hidden',
      background: 'rgba(10,19,33,0.92)',
      border: '1.5px solid rgba(148,180,214,0.25)',
      boxShadow: '0 22px 54px rgba(0,0,0,0.4)',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: S1.headH,
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(8,15,27,0.94)',
        borderBottom: '1px solid rgba(148,180,214,0.14)',
        zIndex: 5,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: 'rgba(37,194,174,0.14)',
            border: '1px solid rgba(37,194,174,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: COLORS.teal,
          }}
        >
          {icon}
        </div>
        <span style={{fontFamily: MONO, fontSize: 14, fontWeight: 800, letterSpacing: 1.6, color: COLORS.text}}>
          {title}
        </span>
        <span style={{fontSize: 13.5, color: COLORS.muted, fontWeight: 600}}>{sub}</span>
      </div>
      <Pill color={COLORS.teal} size="sm">
        REKAMAN ASLI
      </Pill>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: S1.headH, height: S1.videoH, overflow: 'hidden', background: '#05080F'}}>
      {children}
    </div>
  </div>
);

const SideTile: React.FC<{
  n: string;
  title: string;
  sub: string;
  color: string;
  state: number;
  icon: ReactNode;
}> = ({n, title, sub, color, state, icon}) => {
  const active = state === 1;
  const done = state === 2;
  return (
    <div
      style={{
        height: 110,
        borderRadius: 14,
        padding: '12px 14px',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: active
          ? `${color}1A`
          : done
            ? 'rgba(37,194,174,0.08)'
            : 'rgba(148,180,214,0.05)',
        border: `${active ? '2px' : '1.5px'} solid ${
          active ? color : done ? 'rgba(37,194,174,0.45)' : 'rgba(148,180,214,0.2)'
        }`,
        boxShadow: active ? `0 0 24px ${color}33` : 'none',
        opacity: active || done ? 1 : 0.78,
      }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: 12,
          flexShrink: 0,
          background: active ? `${color}2A` : done ? 'rgba(37,194,174,0.16)' : 'rgba(148,180,214,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: active ? color : done ? COLORS.teal : COLORS.muted,
        }}
      >
        {done ? '✓' : icon}
      </div>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{fontSize: 20, fontWeight: 800, color: active || done ? COLORS.text : COLORS.muted, lineHeight: 1.15}}>
          {title}
        </div>
        <div style={{fontSize: 13.5, color: COLORS.muted, marginTop: 4}}>{sub}</div>
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 12,
          fontWeight: 800,
          color: active ? color : done ? COLORS.teal : COLORS.dim,
          padding: '3px 7px',
          borderRadius: 8,
          background: 'rgba(6,12,22,0.5)',
          border: `1px solid ${active ? `${color}66` : 'rgba(148,180,214,0.2)'}`,
          flexShrink: 0,
        }}
      >
        {n}
      </div>
    </div>
  );
};

export const StageDualDemo: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const l1 = S08.lineById.s08_l1;
  const outP = clamp01((duration - frame) / FADE);
  const inP = easeOut(clamp01((frame - 2) / 16));
  const tile1At = l1.startFrame + 46;
  const tile2At = l1.startFrame + 102;
  const t1 = frame >= tile2At ? 2 : frame >= tile1At ? 1 : 0;
  const t2 = frame >= tile2At ? 1 : 0;

  return (
    <AbsoluteFill style={{opacity: outP}}>
      <StageHeader tag="DEMO SISTEM" title="Dua cara memasukkan foto ke model" accent={COLORS.teal} />

      <div style={{position: 'absolute', inset: 0, opacity: inP, transform: `translateY(${(1 - inP) * 14}px)`}}>
        {/* Kartu A — webcam */}
        <CardShell
          left={S1.ax}
          title="DEMO WEBCAM"
          sub="kamera siang"
          icon={<CameraIcon size={17} />}
        >
          <OffthreadVideo
            src={staticFile('footage/demowebcam.mp4')}
            startFrom={0}
            endAt={320}
            playbackRate={1}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </CardShell>

        {/* Kartu B — upload */}
        <CardShell
          left={S1.bx}
          title="DEMO UPLOAD"
          sub="unggah gambar"
          icon={<UploadIcon size={17} />}
        >
          <OffthreadVideo
            src={staticFile('footage/demogambar.mp4')}
            startFrom={30}
            endAt={320}
            playbackRate={1.25}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </CardShell>

        {/* Sidebar HUD */}
        <div
          style={{
            position: 'absolute',
            left: S1.sx,
            top: S1.top,
            width: S1.sw,
            height: S1.cardH,
            ...glass,
            boxSizing: 'border-box',
            padding: '18px 20px',
            background: 'rgba(10,19,33,0.9)',
            borderRadius: 18,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <span style={{fontFamily: MONO, fontSize: 12.5, letterSpacing: 2.2, color: COLORS.amber, fontWeight: 800}}>
              ALUR DEMO
            </span>
            <span style={{fontFamily: MONO, fontSize: 12.5, color: COLORS.dim, letterSpacing: 0.8}}>2 cara input</span>
          </div>
          <div style={{fontSize: 23, fontWeight: 900, color: COLORS.text, marginTop: 6, letterSpacing: 0.2}}>
            Pengguna pilih salah satu
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14}}>
            <SideTile
              n="1"
              title="Unggah gambar"
              sub="Pilih file JPG / PNG"
              color={COLORS.blue}
              state={t1}
              icon={<UploadIcon size={22} />}
            />
            <SideTile
              n="2"
              title="Jepret dari kamera"
              sub="Ambil gambar langsung"
              color={COLORS.amber}
              state={t2}
              icon={<CameraIcon size={22} />}
            />
          </div>
          <div style={{marginTop: 14, fontSize: 13.5, color: COLORS.muted, lineHeight: 1.35}}>
            Kedua jalur bermuara ke model yang sama.
          </div>
        </div>

        {/* Strip alur pengolahan */}
        <div
          style={{
            position: 'absolute',
            left: 48,
            top: 616,
            width: 1824,
            height: 314,
            ...glass,
            boxSizing: 'border-box',
            padding: '20px 24px',
            background: 'rgba(10,19,33,0.86)',
            opacity: clamp01((frame - 8) / 16),
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 20}}>
            <span style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.4, color: COLORS.amber, fontWeight: 800}}>
              ALUR PENGOLAHAN FOTO
            </span>
            <span style={{fontSize: 14.5, color: COLORS.muted, fontWeight: 600}}>
              Tahap 1 sedang berjalan di kedua rekaman
            </span>
          </div>
          <div style={{display: 'flex', alignItems: 'stretch', marginTop: 14}}>
            {FLOW_STEPS.map((step, i) => {
              const active = i === 0;
              return (
                <div key={step.n} style={{display: 'flex', flex: 1, alignItems: 'stretch'}}>
                  <div
                    style={{
                      flex: 1,
                      height: 206,
                      boxSizing: 'border-box',
                      padding: '16px 18px',
                      borderRadius: 16,
                      background: active ? `${step.color}12` : 'rgba(148,180,214,0.035)',
                      border: `1.5px solid ${active ? `${step.color}bb` : 'rgba(148,180,214,0.16)'}`,
                      boxShadow: active ? `0 0 28px ${step.color}22` : 'none',
                      opacity: active ? 1 : 0.78,
                    }}
                  >
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <span style={{fontFamily: MONO, fontSize: 14, fontWeight: 900, letterSpacing: 1.4, color: active ? step.color : COLORS.dim}}>
                        {step.n}
                      </span>
                      <span
                        style={{
                          fontFamily: MONO,
                          fontSize: 11,
                          fontWeight: 800,
                          letterSpacing: 1.2,
                          padding: '4px 9px',
                          borderRadius: 999,
                          color: active ? '#06131F' : COLORS.dim,
                          background: active ? step.color : 'rgba(148,180,214,0.08)',
                          border: `1px solid ${active ? step.color : 'rgba(148,180,214,0.18)'}`,
                        }}
                      >
                        {active ? '● TAHAP INI' : 'BERIKUTNYA'}
                      </span>
                    </div>
                    <div style={{fontSize: 23, fontWeight: 800, color: active ? COLORS.text : COLORS.muted, marginTop: 16, lineHeight: 1.15}}>
                      {step.title}
                    </div>
                    <div style={{fontSize: 15.5, color: COLORS.muted, marginTop: 8, lineHeight: 1.38}}>{step.sub}</div>
                    <div style={{marginTop: 18, height: 5, borderRadius: 99, background: 'rgba(148,180,214,0.12)', overflow: 'hidden'}}>
                      <div
                        style={{
                          width: active ? '38%' : '0%',
                          height: '100%',
                          borderRadius: 99,
                          background: step.color,
                          boxShadow: `0 0 10px ${step.color}`,
                        }}
                      />
                    </div>
                  </div>
                  {i < FLOW_STEPS.length - 1 && (
                    <div style={{width: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M4 10h11M11 5l5 5-5 5" stroke="rgba(148,180,214,0.5)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* =====================================================================
   TAHAP 2 — Hasil upload: BERANTAKAN 100% (203..339)
   ===================================================================== */

const RESULT_AT = 18;

const ProbRow: React.FC<{label: string; value: string; pct: number; color: string}> = ({label, value, pct, color}) => (
  <div>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
      <span style={{display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 18, fontWeight: 800, color}}>
        <span style={{width: 10, height: 10, borderRadius: '50%', background: color}} />
        {label}
      </span>
      <span style={{fontFamily: MONO, fontSize: 20, fontWeight: 800, color: COLORS.text}}>{value}</span>
    </div>
    <div style={{marginTop: 6, height: 10, borderRadius: 99, background: 'rgba(148,180,214,0.12)', overflow: 'hidden'}}>
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          borderRadius: 99,
          background: `linear-gradient(90deg, ${color}99, ${color})`,
          boxShadow: `0 0 10px ${color}77`,
        }}
      />
    </div>
  </div>
);

export const StageUploadResult: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inP = clamp01(frame / FADE);
  const outP = clamp01((duration - frame) / FADE);
  const opacity = Math.min(inP, outP);

  const showResult = frame >= RESULT_AT;
  const pop = spring({frame: frame - RESULT_AT, fps, config: {damping: 13, mass: 0.7, stiffness: 140}});
  const conf = 100 * easeOut(clamp01((frame - 20) / 22));
  const confLabel = conf.toFixed(2).replace('.', ',');
  const barP = easeOut(clamp01((frame - 24) / 20));
  const markP = clamp01((frame - 14) / 10);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.25);

  const tileStyle: CSSProperties = {
    flex: 1,
    height: 88,
    borderRadius: 14,
    background: 'rgba(148,180,214,0.06)',
    border: '1px solid rgba(148,180,214,0.18)',
    padding: '11px 13px',
    boxSizing: 'border-box',
  };

  return (
    <AbsoluteFill style={{opacity}}>
      <StageHeader tag="DEMO SISTEM" title="Model langsung memberi label + confidence" accent={COLORS.teal} />

      {/* Kartu kiri — rekaman upload */}
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 186,
          width: 1196,
          height: 752,
          borderRadius: 20,
          overflow: 'hidden',
          background: 'rgba(10,19,33,0.92)',
          border: '1.5px solid rgba(148,180,214,0.25)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.42)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 60,
            padding: '0 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(148,180,214,0.12)',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <span style={{width: 9, height: 9, borderRadius: '50%', background: COLORS.teal, boxShadow: `0 0 10px ${COLORS.teal}`}} />
            <span style={{fontFamily: MONO, fontSize: 14.5, fontWeight: 800, letterSpacing: 1.8, color: COLORS.text}}>
              DEMO UPLOAD · HASIL PREDIKSI
            </span>
            <span style={{fontSize: 14, color: COLORS.muted, fontWeight: 600}}>webapp ShoeSense</span>
          </div>
          <Pill color={COLORS.teal} size="sm">
            REKAMAN ASLI
          </Pill>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 20,
            top: 60,
            width: 1156,
            height: 610,
            borderRadius: 12,
            overflow: 'hidden',
            background: '#05080F',
          }}
        >
          <OffthreadVideo
            src={staticFile('footage/demogambar.mp4')}
            startFrom={326}
            endAt={508}
            playbackRate={0.8}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
          {/* Sorotan panel hasil prediksi */}
          <div
            style={{
              position: 'absolute',
              left: 613,
              top: 66,
              width: 415,
              height: 304,
              borderRadius: 12,
              border: `2.5px solid ${COLORS.coral}`,
              boxShadow: `0 0 ${12 + 12 * pulse}px rgba(255,107,94,0.55), inset 0 0 22px rgba(255,107,94,0.12)`,
              opacity: markP * 0.95,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -2,
                top: -31,
                padding: '3px 10px',
                borderRadius: '8px 8px 8px 0',
                background: COLORS.coral,
                color: '#1B0503',
                fontFamily: MONO,
                fontSize: 12.5,
                fontWeight: 900,
                letterSpacing: 1.2,
                whiteSpace: 'nowrap',
              }}
            >
              PREDIKSI MODEL
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 22,
            right: 22,
            top: 684,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(148,180,214,0.14)',
          }}
        >
          <span style={{fontSize: 14.5, color: COLORS.muted}}>
            Sumber: <span style={{color: COLORS.text, fontFamily: MONO, fontSize: 13.5}}>footage/demogambar.mp4</span> · webapp
            ShoeSense
          </span>
          <span style={{fontFamily: MONO, fontSize: 13, color: COLORS.teal, fontWeight: 700, letterSpacing: 0.8}}>
            Upload → Analisis → Hasil
          </span>
        </div>
      </div>

      {/* Panel kanan — output model */}
      <div
        style={{
          position: 'absolute',
          left: 1276,
          top: 186,
          width: 588,
          height: 752,
          borderRadius: 20,
          background: 'rgba(10,19,33,0.92)',
          border: `1.5px solid ${showResult ? 'rgba(255,107,94,0.5)' : 'rgba(245,185,66,0.4)'}`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.42)',
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: 28, top: 24, right: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: MONO, fontSize: 13, letterSpacing: 2.6, color: COLORS.amber, fontWeight: 800}}>
            OUTPUT MODEL
          </span>
          <span style={{fontFamily: MONO, fontSize: 12.5, color: COLORS.dim, letterSpacing: 0.8}}>upload gambar</span>
        </div>

        {/* State menganalisis */}
        {frame < RESULT_AT + 8 && (
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 120,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              opacity: clamp01((frame - 1) / 8) * (1 - clamp01((frame - RESULT_AT) / 7)),
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: '50%',
                border: '4px solid rgba(245,185,66,0.2)',
                borderTopColor: COLORS.amber,
                transform: `rotate(${frame * 13}deg)`,
              }}
            />
            <div style={{fontFamily: MONO, fontSize: 17, fontWeight: 800, letterSpacing: 1.8, color: COLORS.amber, textAlign: 'center'}}>
              MENGANALISIS GAMBAR…
            </div>
            <div style={{fontSize: 16.5, color: COLORS.muted, textAlign: 'center'}}>Model membaca foto yang diunggah.</div>
          </div>
        )}

        {/* Hasil prediksi */}
        {showResult && (
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 58,
              bottom: 64,
              display: 'flex',
              flexDirection: 'column',
              opacity: Math.min(1, pop * 1.7),
              transform: `scale(${0.95 + 0.05 * pop})`,
              transformOrigin: 'left top',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 18,
                  background: COLORS.coral,
                  color: '#1B0503',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 0 30px rgba(255,107,94,0.35)',
                }}
              >
                <WarningIcon size={38} />
              </div>
              <div>
                <div style={{fontFamily: MONO, fontSize: 12.5, letterSpacing: 1.8, color: COLORS.muted, fontWeight: 700}}>
                  PREDIKSI MODEL
                </div>
                <div style={{fontSize: 62, fontWeight: 900, color: COLORS.coral, lineHeight: 1.02, letterSpacing: -0.5}}>
                  BERANTAKAN
                </div>
              </div>
            </div>

            <div style={{fontSize: 19, color: COLORS.muted, marginTop: 8, fontWeight: 600}}>
              Rak sepatu terdeteksi tidak tertata.
            </div>

            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 22}}>
              <span style={{fontFamily: MONO, fontSize: 12.5, letterSpacing: 1.8, color: COLORS.muted, fontWeight: 700}}>
                CONFIDENCE
              </span>
              <span style={{fontSize: 13.5, color: COLORS.muted}}>keyakinan model</span>
            </div>
            <div style={{fontFamily: MONO, fontSize: 84, fontWeight: 900, color: COLORS.coral, lineHeight: 1.02, letterSpacing: -2, marginTop: 2}}>
              {confLabel}%
            </div>
            <div style={{marginTop: 4, height: 16, borderRadius: 99, background: 'rgba(148,180,214,0.12)', overflow: 'hidden'}}>
              <div
                style={{
                  width: `${conf}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${COLORS.coralDark}, ${COLORS.coral})`,
                  boxShadow: `0 0 16px ${COLORS.coral}88`,
                }}
              />
            </div>
            <div style={{fontSize: 14, color: COLORS.muted, marginTop: 8}}>Seberapa yakin model dengan prediksinya.</div>

            <div style={{height: 1, background: 'rgba(148,180,214,0.16)', marginTop: 16}} />

            <div style={{fontFamily: MONO, fontSize: 12.5, letterSpacing: 1.8, color: COLORS.muted, fontWeight: 700, marginTop: 14}}>
              PROBABILITAS KELAS
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12}}>
              <ProbRow
                label="Berantakan"
                value={`${confLabel}%`}
                pct={conf}
                color={COLORS.coral}
              />
              <ProbRow
                label="Rapi"
                value={`${(100 - conf).toFixed(2).replace('.', ',')}%`}
                pct={100 - conf}
                color={COLORS.teal}
              />
            </div>

            <div style={{display: 'flex', gap: 10, marginTop: 20}}>
              {[
                {label: 'MODEL', value: 'Pure YOLO v2'},
                {label: 'INFERENSI', value: '95,9 ms'},
                {label: 'RESOLUSI', value: '1600×1200'},
              ].map((tile) => {
                const tp = spring({frame: frame - (RESULT_AT + 14), fps, config: {damping: 15, mass: 0.6, stiffness: 120}});
                return (
                  <div key={tile.label} style={{...tileStyle, opacity: 0.4 + 0.6 * tp, transform: `translateY(${(1 - tp) * 8}px)`}}>
                    <div style={{fontFamily: MONO, fontSize: 10.5, letterSpacing: 1.4, color: COLORS.dim, fontWeight: 700}}>
                      {tile.label}
                    </div>
                    <div style={{fontSize: 20, fontWeight: 800, color: COLORS.text, marginTop: 6, whiteSpace: 'nowrap'}}>
                      {tile.value}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 'auto',
                height: 48,
                borderRadius: 13,
                background: 'rgba(37,194,174,0.08)',
                border: '1px solid rgba(37,194,174,0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 14px',
                fontSize: 15.5,
                color: COLORS.text,
                fontWeight: 600,
                opacity: clamp01((frame - (RESULT_AT + 22)) / 10),
              }}
            >
              <span style={{color: COLORS.teal, fontWeight: 900}}>✓</span>
              Label + confidence langsung tampil di layar pengguna.
            </div>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            bottom: 20,
            fontFamily: MONO,
            fontSize: 12.5,
            color: COLORS.dim,
          }}
        >
          Sumber: rekaman demo upload · ShoeSense
        </div>
      </div>
    </AbsoluteFill>
  );
};
