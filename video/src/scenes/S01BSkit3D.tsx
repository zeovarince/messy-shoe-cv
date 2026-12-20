import {useLayoutEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree, useLoader} from '@react-three/fiber';
import {DataTexture, RGBAFormat, LinearFilter, CanvasTexture, SRGBColorSpace, TextureLoader, PlaneGeometry} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {SKIT_TIMELINE} from '../data/skitTimings';
import {speakerLabel, speakerColor} from '../theme';
import {SculptedCharacter} from './SkitCharacter3D';

type V = [number, number, number];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: V, b: V, t: number): V => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const Ball: React.FC<{p: V; s: V; c: string}> = ({p, s, c}) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[1, 28, 20]} />
    <meshStandardMaterial color={c} roughness={0.72} />
  </mesh>
);
const Box: React.FC<{p: V; s: V; c: string; r?: V}> = ({p, s, c, r}) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.78} />
  </mesh>
);
const Round: React.FC<{p: V; s: V; c: string; r?: V; radius?: number}> = ({p, s, c, r, radius = 0.08}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(radius, ...s.map(v => v / 2))), [s[0], s[1], s[2], radius]);
  return <mesh position={p} rotation={r} geometry={geo}><meshStandardMaterial color={c} roughness={0.7} /></mesh>;
};
const shadowPixels = new Uint8Array(64*64*4);
for (let y=0;y<64;y++) for (let x=0;x<64;x++) {
  const i=(y*64+x)*4, r=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5);
  shadowPixels[i]=shadowPixels[i+1]=shadowPixels[i+2]=255;
  shadowPixels[i+3]=Math.round(255*Math.pow(Math.max(0,1-r*r),2));
}
const shadowMap=new DataTexture(shadowPixels,64,64,RGBAFormat);
shadowMap.magFilter=LinearFilter; shadowMap.minFilter=LinearFilter; shadowMap.needsUpdate=true;
const Shadow: React.FC<{x: number; z: number; w: number; d: number}> = ({x,z,w,d}) => (
  <mesh position={[x,0.016,z]} rotation={[-Math.PI/2,0,0]} scale={[w*1.6,d*1.6,1]}>
    <planeGeometry args={[2,2]} />
    <meshBasicMaterial map={shadowMap} color="#3a2e29" transparent opacity={0.43} depthWrite={false} />
  </mesh>
);
const Sign: React.FC<{text: string; p: V}> = ({text,p}) => {
  const texture=useMemo(() => {
    const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=96;
    const ctx=canvas.getContext('2d')!;
    ctx.fillStyle='#476c69'; ctx.fillRect(0,0,512,96);
    ctx.font='bold 48px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle='#fff2ce'; ctx.fillText(text,256,50);
    const tex=new CanvasTexture(canvas); tex.colorSpace=SRGBColorSpace; return tex;
  },[text]);
  return <mesh position={p}><planeGeometry args={[2.35,0.34]} /><meshStandardMaterial map={texture} /></mesh>;
};
const Shoe: React.FC<{p: V; c: string; r?: V}> = ({p, c, r}) => (
  <group position={p} rotation={r}>
    <Round p={[0, 0.04, 0.055]} s={[0.29, 0.08, 0.56]} c="#e7e5dc" radius={0.04} />
    <Ball p={[0, 0.13, 0.045]} s={[0.145, 0.13, 0.255]} c={c} />
    <Ball p={[0, 0.19, -0.075]} s={[0.12, 0.075, 0.13]} c={c} />
    {[-0.01, 0.055, 0.12].map(z => <Box key={z} p={[0, 0.237, z]} s={[0.14, 0.018, 0.021]} c="#e9e6db" />)}
  </group>
);
type PersonKey = 'hendrik' | 'riel' | 'raffi' | 'pakmul';
const PEOPLE: Record<PersonKey, {skin: string; hair: string; shirt: string; pants: string; accent: string; x: number; z: number; enter: number}> = {
  hendrik: {skin:'#b97951', hair:'#28232a', shirt:'#244c80', pants:'#29394a', accent:'#e8a83c', x:-1.45, z:0.65, enter:2},
  pakmul: {skin:'#c98e65', hair:'#29272a', shirt:'#14675e', pants:'#263647', accent:'#42ab98', x:1.55, z:0.28, enter:3},
  riel: {skin:'#bf805a', hair:'#28232b', shirt:'#8b4c9c', pants:'#29374c', accent:'#d1a3db', x:-3.15, z:0.48, enter:5},
  raffi: {skin:'#c68960', hair:'#332629', shirt:'#d9862d', pants:'#344458', accent:'#f6bd58', x:0.0, z:1.2, enter:5},
};

const FACE_EXPRESSIONS: Record<PersonKey, Record<string, number>> = {
  hendrik:{casual:0,embarrassed:2,determined:4,confident:4,shocked:1,worried:3},
  riel:{neutral:0,curious:1,happy:3,confident:4,worried:5},
  raffi:{curious:1,determined:4,warm:3,happy:3,thinking:2},
  pakmul:{tired:1,firm:2,thinking:1,warm:5,inspired:5},
};
const KitHead: React.FC<{id:PersonKey; frame:number; speaking:boolean; expression?:string; facing:number}> = ({id,frame,speaking,expression,facing}) => {
  const textures=useLoader(TextureLoader,Array.from({length:6},(_,i)=>staticFile('skit/kit-faces/'+id+'-'+i+'.png')));
  textures.forEach(t=>{t.colorSpace=SRGBColorSpace;});
  const geometry=useMemo(()=>{
    const g=new PlaneGeometry(1.18,1.32,20,20);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) p.setZ(i,-0.055*Math.pow(p.getX(i)/0.59,2));
    p.needsUpdate=true;g.computeVertexNormals();return g;
  },[]);
  const expr=expression ? (FACE_EXPRESSIONS[id][expression] ?? 0) : 0;
  const mouth=speaking && Math.sin(frame*0.65)>0.15;
  const idx=mouth ? (id==='pakmul'?2:1) : expr;
  return <group position={[0,2.02,0]} scale={0.84} rotation={[0.025*Math.sin(frame/12),facing+(speaking?0.09*Math.sin(frame/10):0),speaking?0.045*Math.sin(frame/15):0.025*Math.sin(frame/30)]}>
    <Ball p={[0,0.47,0.02]} s={[0.43,0.52,0.36]} c={PEOPLE[id].hair} />
    <mesh position={[0,0.48,0.47]} geometry={geometry}>
      <meshBasicMaterial map={textures[idx]} transparent alphaTest={0.08} toneMapped={false} side={2} />
    </mesh>
  </group>;
};

const Person: React.FC<{id: PersonKey; frame: number; beat: number; beatStart: number; speaking: boolean; expression?:string}> = ({id, frame, beat, beatStart, speaking, expression}) => {
  const c = PEOPLE[id];
  if (beat < c.enter) return null;
  const walk = smooth((frame - beatStart) / 35);
  const entering = beat === c.enter;
  const side = id === 'pakmul' || id === 'raffi' ? 1 : -1;
  const x = c.x + (entering ? side * (1 - walk) * 4.5 : 0);
  const step = entering ? Math.sin(walk * Math.PI * 8) * (1 - walk) * 0.75 : 0;
  const kick = id === 'hendrik' && beat === 2 ? Math.sin(Math.PI * clamp((frame - beatStart - 44) / 28)) : 0;
  const talk = speaking ? 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.34)) : 0;
  const gesture = speaking ? Math.sin(frame * 0.105) * 0.23 + 0.62 : 0;
  const facing = id === 'pakmul' ? -0.27 : id === 'hendrik' ? 0.26 : 0.12;
  const size = id === 'pakmul' ? 1.1 : 1;
  return <group position={[x, 0, c.z]} scale={size}>
    <Shadow x={0} z={0} w={0.49} d={0.34} />
    {[-1, 1].map((side, i) => <group key={side} position={[side * 0.19, 1.05, 0]} rotation={[step * side - (i === 1 ? kick * 1.05 : 0), 0, side * 0.025]}>
      <mesh position={[0, -0.43, 0]}><capsuleGeometry args={[0.145, 0.59, 6, 18]} /><meshStandardMaterial color={c.pants} /></mesh>
      <Round p={[0, -0.95, 0.09]} s={[0.31, 0.18, 0.55]} c="#253141" radius={0.075} />
      <Round p={[0, -1.025, 0.09]} s={[0.31, 0.055, 0.55]} c="#e8e6dc" radius={0.025} />
    </group>)}
    <group position={[0,1.05,0]} rotation={[speaking?0.045*Math.sin(frame/11):0.015*Math.sin(frame/24),speaking?0.10*Math.sin(frame/20):0,0.026*Math.sin(frame/27)]}>
      <group position={[0,-1.05,0]}>
    <Round p={[0, 1.48, 0]} s={[0.79, 0.91, 0.49]} c={c.shirt} radius={0.18} />
    <Round p={[0, 1.06, 0]} s={[0.71, 0.19, 0.45]} c={c.pants} radius={0.07} />
    {id === 'pakmul' ? <group>
      {Array.from({length: 20}, (_, i) => <Box key={i} p={[(i%4-1.5)*0.15,1.18+Math.floor(i/4)*0.14,0.254]} s={[0.055,0.055,0.014]} r={[0,0,Math.PI/4]} c={c.accent} />)}
      <Round p={[0.17, 1.65, 0.265]} s={[0.2, 0.17, 0.035]} c="#1c8073" radius={0.025} />
    </group> : <group>
      <Ball p={[0, 1.9, -0.1]} s={[0.31, 0.16, 0.24]} c={c.shirt} />
      {[-1, 1].map(side => <Box key={side} p={[side * 0.09, 1.71, 0.259]} s={[0.025, 0.3, 0.022]} c={c.accent} />)}
      <Round p={[0, 1.23, 0.25]} s={[0.39, 0.17, 0.035]} c={c.shirt} radius={0.025} />
    </group>}
    {[-1, 1].map((side, i) => <group key={side} position={[side * 0.43, 1.79, 0]} rotation={[step * side * 0.5 - gesture * (i ? 1 : 0.35), 0, side * (0.13 + gesture * (i ? 0.7 : 0.25))]}>
      <mesh position={[0, -0.24, 0]}><capsuleGeometry args={[0.135, 0.27, 6, 18]} /><meshStandardMaterial color={c.shirt} /></mesh>
      <group position={[0, -0.47, 0]} rotation={[-0.14 - gesture * 0.5, 0, 0]}>
        <mesh position={[0, -0.19, 0]}><capsuleGeometry args={[0.105, 0.2, 6, 16]} /><meshStandardMaterial color={c.shirt} /></mesh>
        <Ball p={[0, -0.37, 0]} s={[0.11, 0.14, 0.11]} c={c.skin} />
      </group>
    </group>)}
    <Ball p={[0,1.94,0]} s={[0.19,0.21,0.18]} c={c.skin} />
    <KitHead id={id} frame={frame} speaking={speaking} expression={expression} facing={facing} />
      </group>
    </group>
  </group>;
};

// The illustrated bodies and faces come from the character kit. Curved meshes
// place them in the lit 3D room while preserving the original artwork.
const BODY_ASPECT: Record<PersonKey, number> = {
  hendrik: 527/1385, riel: 567/1381, raffi: 487/1381, pakmul: 607/1925,
};
const KitPerson: React.FC<{id:PersonKey; frame:number; beat:number; beatStart:number; speaking:boolean}> =
  ({id, frame, beat, beatStart, speaking}) => {
  const c=PEOPLE[id];
  if(beat<c.enter) return null;
  const walk=smooth((frame-beatStart)/45);
  const entering=beat===c.enter;
  const direction=id==='pakmul'||id==='raffi'?1:-1;
  const approach=id==='pakmul'
    ? (beat===3 ? -1.5*walk : beat===4 ? -1.5 : beat===5 ? -1.5*(1-walk) : 0)
    : 0;
  const x=c.x+approach+(entering?direction*(1-walk)*4.5:0);
  const step=entering?Math.sin(walk*Math.PI*8)*(1-walk):0;
  const kick=id==='hendrik'&&beat===2?Math.sin(Math.PI*clamp((frame-beatStart-44)/28)):0;
  const turn=(beat===5 || (beat===4 && id==='hendrik'))
    ? smooth((frame-beatStart-12)/28) : 0;
  const targetX=id==='pakmul' ? -1.45 : 1.55;
  const targetZ=id==='pakmul' ? 0.65 : 0.28;
  const lookYaw=turn*Math.max(-1.25,Math.min(1.25,Math.atan2(targetX-x,targetZ-c.z)));
  return <group position={[x,Math.abs(step)*0.035,c.z]} scale={id==='pakmul'?1.06:1}>
    <Shadow x={0} z={0} w={0.48} d={0.28}/>
    <SculptedCharacter id={id} frame={frame} speaking={speaking} step={step} kick={kick} lookYaw={lookYaw}/>
  </group>;
};

const Plant: React.FC<{p: V}> = ({p}) => <group position={p}>
  <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.28, 0.2, 0.52, 24]} /><meshStandardMaterial color="#b36a47" /></mesh>
  <Box p={[0, 0.91, 0]} s={[0.055, 1.18, 0.055]} c="#5b6940" />
  {Array.from({length: 9}, (_, i) => {
    const a = i * 2.4;
    return <group key={i} position={[0, 0.75 + i * 0.105, 0]} rotation={[0, a, 0]}>
      <Ball p={[0.21, 0.1, 0]} s={[0.28, 0.095, 0.13]} c={i % 2 ? '#42875b' : '#55975c'} />
    </group>;
  })}
</group>;

const Room: React.FC<{kick: number}> = ({kick}) => <group>
  <Box p={[0, -0.1, 0]} s={[18, 0.18, 11]} c="#c9b59b" />
  {Array.from({length: 19}, (_, i) => <Box key={'x'+i} p={[-9+i, 0.002, 0]} s={[0.012, 0.006, 11]} c="#aa9984" />)}
  {Array.from({length: 12}, (_, i) => <Box key={'z'+i} p={[0, 0.003, -5.5+i]} s={[18, 0.006, 0.012]} c="#aa9984" />)}
  <Box p={[0, 3.1, -4.15]} s={[18, 6.2, 0.2]} c="#e1cba9" />
  <Box p={[0, 0.2, -4.0]} s={[18, 0.4, 0.13]} c="#a98d71" />
  <Box p={[-8.8, 3.1, 0]} s={[0.2, 6.2, 10]} c="#d9c09c" />
  {[-6.4, -3.5].map(x => <group key={x} position={[x, 3.5, -3.98]}>
    <Box p={[0, 0, 0]} s={[2.63, 2.15, 0.14]} c="#8b765e" />
    <Box p={[0, 0, 0.09]} s={[2.39, 1.91, 0.05]} c="#a7d8df" />
    <Box p={[0, -0.48, 0.12]} s={[2.35, 0.55, 0.03]} c="#96bd9d" />
    <Box p={[0, 0, 0.15]} s={[0.07, 1.95, 0.07]} c="#95826c" />
    <Box p={[0, 0.15, 0.15]} s={[2.42, 0.07, 0.07]} c="#95826c" />
    <Box p={[0, -1.1, 0.18]} s={[2.8, 0.12, 0.35]} c="#9c8164" />
  </group>)}
  <group position={[3.2, 0, -3.94]}>
    <Box p={[0, 1.95, 0]} s={[3.3, 3.9, 0.2]} c="#88745f" />
    <Box p={[0, 1.92, 0.12]} s={[3.02, 3.62, 0.06]} c="#a9c5c6" />
    <Box p={[0, 0.56, 0.16]} s={[3.02, 0.91, 0.07]} c="#b0997b" />
    <Box p={[0, 1.96, 0.2]} s={[0.08, 3.6, 0.08]} c="#8c7964" />
    <Box p={[0, 3.23, 0.2]} s={[3.05, 0.09, 0.08]} c="#8c7964" />
    <Box p={[0.2, 1.75, 0.28]} s={[0.23, 0.055, 0.08]} c="#e3cb92" />
    <Box p={[0, 4.2, 0.08]} s={[2.4, 0.36, 0.12]} c="#476c69" />
    <Sign text="LAB SISTER" p={[0,4.2,0.148]} />
  </group>
  <Shadow x={-0.1} z={-1.7} w={1.35} d={0.48} />
  <group position={[-0.1, 0, -1.7]}>
    {[-1.3, 1.3].map(x => <Round key={x} p={[x, 1.01, 0]} s={[0.14, 2.02, 0.86]} c="#98613c" radius={0.035} />)}
    {[0.16, 0.77, 1.38, 1.99].map(y => <Round key={y} p={[0,y,0]} s={[2.7, 0.13, 0.86]} c="#b77d4c" radius={0.035} />)}
    {[-0.88, 0, 0.88].map(x => <Box key={x} p={[x, 1.07, 0]} s={[0.08, 1.85, 0.82]} c="#a56c42" />)}
    {[0,1,2].map(row => [-0.9,-0.45,0.45,0.9].map((x, i) => <Shoe key={row+':'+i} p={[x, 0.23 + row * 0.61, 0.04]} c={['#475d7b','#914f42','#52634d','#48474e'][(row+i)%4]} />))}
  </group>
  <Plant p={[-4.9, 0, -2.3]} />
  <Plant p={[5.7, 0, -2.8]} />
  <Shoe p={[-0.7 + kick * 0.9, 0.02 + Math.sin(kick * Math.PI) * 0.28, 1.0]} c="#4e627e" r={[0, 0.6 + kick * 0.8, 0]} />
  {kick>0.5 && <group>
    <Shoe p={[-1.08,0.02,0.85]} c="#914f42" r={[0,1.8,0.06]}/>
    <Shoe p={[-0.25,0.02,1.27]} c="#52634d" r={[0,-0.8,0.05]}/>
  </group>}
</group>;

const SHOTS: Array<{p: V; t: V}> = [
  {p:[0,3.35,8.2], t:[0,1.65,-0.5]},
  {p:[-1.05,3.0,6.0], t:[-1.15,1.65,0]},
  {p:[1.0,3.25,7.0], t:[0.3,1.65,-0.2]},
  {p:[0.2,3.1,6.1], t:[0.15,1.65,0.1]},
  {p:[0,3.5,9.0], t:[-0.4,1.65,0]},
  {p:[0,3.1,6.5], t:[0,1.7,0]},
];
const CameraRig: React.FC<{p: V; t: V}> = ({p,t}) => {
  const camera = useThree(s => s.camera);
  useLayoutEffect(() => {
    camera.position.set(...p);
    camera.lookAt(...t);
    camera.updateMatrixWorld();
  }, [camera, p[0], p[1], p[2], t[0], t[1], t[2]]);
  return null;
};

const CallPanel: React.FC<{frame:number}> = ({frame}) => <div style={{
  position:'absolute',top:90,right:42,width:380,borderRadius:22,overflow:'hidden',
  boxShadow:'0 16px 42px #25202c55',fontFamily:'Arial, sans-serif',
  transform:'translateY('+((1-smooth(frame/16))*-18)+'px)',opacity:0.98,
}}>
  <div style={{background:'#172638',padding:'20px 24px',color:'#fff',display:'flex',alignItems:'center',gap:16}}>
    <div style={{width:52,height:52,borderRadius:'50%',display:'grid',placeItems:'center',background:'#34516a',fontSize:21,fontWeight:800}}>DL</div>
    <div><div style={{fontSize:24,fontWeight:800}}>Dosen Lab</div>
      <div style={{fontSize:16,color:'#76e3b4',marginTop:4}}>● {frame<20?'Panggilan masuk':'Sedang menelepon'}</div></div>
  </div>
  <div style={{background:'#f7f3ea',padding:'20px 24px',color:'#26364a',fontSize:20,fontWeight:700}}>
    <div style={{display:'flex',alignItems:'center',gap:5,height:28}}>
      {Array.from({length:24},(_,i)=><span key={i} style={{width:8,borderRadius:6,background:'#20a58e',
        height:5+Math.abs(Math.sin(i*1.6+frame*0.19))*22}}/>)}
    </div>
    <div style={{marginTop:12}}>Panggilan suara</div>
  </div>
</div>;

const FeaturePanel: React.FC<{frame:number}> = ({frame}) => {
  const line=SKIT_TIMELINE.lines.find(l=>l.id==='pakmul_b5_l3');
  if(!line || frame<line.fromFrame || frame>line.fromFrame+line.durationInFrames+30) return null;
  const features=[
    {name:'Kamera',word:'Kamera',color:'#64a8ff',symbol:'◉'},
    {name:'AI',word:'AI',color:'#4bd6ba',symbol:'✦'},
    {name:'Notifikasi',word:'notifikasi',color:'#f4b949',symbol:'▲'},
  ];
  return <div style={{position:'absolute',top:110,right:42,width:390,padding:22,
    background:'rgba(22,34,47,0.96)',border:'1px solid #62778c',borderRadius:22,
    boxShadow:'0 18px 36px #1b243455',fontFamily:'Arial, sans-serif',color:'#f3f7fb'}}>
    <div style={{fontSize:15,letterSpacing:2,fontWeight:800,color:'#62d9c5'}}>MISI KELOMPOK PSD</div>
    <div style={{fontSize:25,fontWeight:800,lineHeight:1.16,margin:'10px 0 18px'}}>Sistem pemantau rak sepatu</div>
    {features.map((f,i)=>{
      const wordAt=line.text.indexOf(f.word);
      const start=line.fromFrame+Math.round(line.durationInFrames*Math.max(0,wordAt)/line.text.length);
      const reveal=smooth((frame-start+1)/14);
      return <div key={f.name} style={{display:'flex',alignItems:'center',gap:13,marginTop:9,
        padding:'11px 13px',borderRadius:11,border:'1px solid '+f.color+'77',background:f.color+'18',
        opacity:reveal,transform:'translateX('+((1-reveal)*24)+'px) scale('+(0.96+0.04*reveal)+')'}}>
        <span style={{display:'grid',placeItems:'center',width:36,height:36,borderRadius:9,
          color:f.color,background:f.color+'30',boxShadow:'inset 0 2px 3px #ffffff30, 0 3px 5px #0004',fontSize:23}}>{f.symbol}</span>
        <span style={{fontSize:23,fontWeight:800,flex:1}}>{f.name}</span>
        <span style={{color:f.color,fontSize:23,fontWeight:800}}>✓</span>
      </div>;
    })}
  </div>;
};

export const S01BSkit3D: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = SKIT_TIMELINE.beats.find(b => frame >= b.fromFrame && frame < b.fromFrame + b.durationInFrames) ?? SKIT_TIMELINE.beats[0];
  const line = SKIT_TIMELINE.lines.find(l => frame >= l.fromFrame && frame < l.fromFrame + l.durationInFrames);
  const shot = SHOTS[beat.id - 1] ?? SHOTS[0];
  const prev = SHOTS[Math.max(0, beat.id - 2)] ?? SHOTS[0];
  const blend = smooth((frame - beat.fromFrame) / 22);
  const pos = mixV(prev.p, shot.p, blend);
  pos[0] += 0.38 * Math.sin(frame / 55);
  const target = mixV(prev.t, shot.t, blend);
  if(beat.id===2 || beat.id===3) {
    const local=frame-beat.fromFrame;
    const pov=beat.id===2
      ? smooth((local-32)/16)*(1-smooth((local-85)/20))
      : 1-smooth((local-65)/35);
    const eye=mixV(pos,[2.65,2.55,3.5],pov);
    const look=mixV(target,[-1.15,1.25,0.55],pov);
    pos[0]=eye[0];pos[1]=eye[1];pos[2]=eye[2];
    target[0]=look[0];target[1]=look[1];target[2]=look[2];
  }
  const kick = beat.id === 2 ? Math.sin(Math.PI * clamp((frame - beat.fromFrame - 44) / 28)) : beat.id>2?1:0;
  return <AbsoluteFill style={{background:'#dec5a4'}}>
    <ThreeCanvas width={1920} height={1080} camera={{position:[0,3.35,8.2], fov:39, near:0.1, far:60}} style={{position:'absolute', inset:0}}>
      <color attach="background" args={['#e7d2b0']} />
      <ambientLight intensity={1.45} />
      <hemisphereLight args={['#fff1d9','#9b8d83',1.15]} />
      <directionalLight position={[-4,7,4]} intensity={2.2} color="#ffe1b5" />
      <directionalLight position={[4,5,-3]} intensity={1.15} color="#a7dcff" />
      <CameraRig p={pos} t={target} />
      <Room kick={kick} />
      {(Object.keys(PEOPLE) as PersonKey[]).map(id => <KitPerson key={id} id={id} frame={frame} beat={beat.id} beatStart={beat.fromFrame} speaking={line?.speaker === id} />)}
    </ThreeCanvas>
    <div style={{position:'absolute', top:30, left:42, padding:'10px 18px', background:'rgba(29,37,45,0.72)', borderRadius:12, color:'#fff3da', fontFamily:'Arial, sans-serif', fontSize:20, fontWeight:800, letterSpacing:2}}>LAB SISTER · RAK SEPATU</div>
    {beat.id===3 && <CallPanel frame={frame-beat.fromFrame}/>}
    <FeaturePanel frame={frame}/>
    {line && <div style={{position:'absolute', left:180, right:180, bottom:54, textAlign:'center', fontFamily:'Arial, sans-serif'}}>
      <div style={{display:'inline-block', maxWidth:'100%', background:'rgba(24,30,39,0.91)', borderRadius:18, padding:'13px 28px 16px', border:'2px solid '+speakerColor(line.speaker), color:'#fffaf0'}}>
        <div style={{fontSize:19, fontWeight:800, color:speakerColor(line.speaker), letterSpacing:2, marginBottom:4}}>{speakerLabel(line.speaker)}</div>
        <div style={{fontSize:34, fontWeight:700, lineHeight:1.25}}>{line.text}</div>
      </div>
    </div>}
  </AbsoluteFill>;
};

