import {useMemo} from 'react';
import {CanvasTexture, SphereGeometry, CatmullRomCurve3, Vector3, Vector2, LatheGeometry, BufferGeometry, Float32BufferAttribute, DoubleSide, SRGBColorSpace} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type V = [number, number, number];
export type CharacterId = 'hendrik' | 'riel' | 'raffi' | 'pakmul';
const colors = {
  hendrik: {skin:'#b97951', hair:'#242029', cloth:'#254d83', pants:'#273747', trim:'#e9aa3c'},
  riel: {skin:'#bf805a', hair:'#29252b', cloth:'#25827f', pants:'#29374c', trim:'#466971'},
  raffi: {skin:'#c68960', hair:'#34272a', cloth:'#d58a32', pants:'#344458', trim:'#f1bc61'},
  pakmul: {skin:'#c98e65', hair:'#303034', cloth:'#145f62', pants:'#263647', trim:'#42ab98'},
};

const Oval: React.FC<{p:V; s:V; c:string; r?:V}> = ({p,s,c,r}) =>
  <mesh position={p} scale={s} rotation={r}><sphereGeometry args={[1,24,18]}/><meshStandardMaterial color={c} roughness={0.72}/></mesh>;
const Block: React.FC<{p:V; s:V; c:string; r?:V; rad?:number}> = ({p,s,c,r,rad=0.06}) => {
  const g=useMemo(()=>new RoundedBoxGeometry(...s,3,Math.min(rad,...s.map(v=>v/2))),[s[0],s[1],s[2],rad]);
  return <mesh position={p} rotation={r} geometry={g}><meshStandardMaterial color={c} roughness={0.72}/></mesh>;
};
const Line: React.FC<{points:V[]; radius:number; c:string}> = ({points,radius,c}) => {
  const curve=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[JSON.stringify(points)]);
  return <mesh><tubeGeometry args={[curve,16,radius,8,false]}/><meshStandardMaterial color={c}/></mesh>;
};
const Segment: React.FC<{p:V; length:number; top:number; bottom:number; c:string}> = ({p,length,top,bottom,c}) =>
  <mesh position={p}><cylinderGeometry args={[top,bottom,length,20]}/><meshStandardMaterial color={c} roughness={0.76}/></mesh>;

function batikTexture() {
  const canvas=document.createElement('canvas'); canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#175e62';ctx.fillRect(0,0,512,512);
  for(let y=-32;y<560;y+=64) for(let x=-32;x<560;x+=64) {
    const xx=x+((Math.floor(y/64)&1)?32:0);
    ctx.save();ctx.translate(xx,y);ctx.rotate(Math.PI/4);
    ctx.strokeStyle='#39928a';ctx.lineWidth=2;ctx.strokeRect(-19,-19,38,38);
    ctx.fillStyle='#58a99b';ctx.fillRect(-6,-6,12,12);
    ctx.fillStyle='#39928a';for(const [a,b] of [[-14,0],[14,0],[0,-14],[0,14]]) {
      ctx.beginPath();ctx.arc(a,b,3,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  const t=new CanvasTexture(canvas);t.colorSpace=SRGBColorSpace;return t;
}

const Head: React.FC<{id:CharacterId; frame:number; speaking:boolean; lookYaw:number}> = ({id,frame,speaking,lookYaw}) => {
  const c=colors[id];
  const profile={
    hendrik:{width:0.355,jaw:0.18,front:0.22,back:-0.09,part:0.025},
    riel:{width:0.35,jaw:0.27,front:0.17,back:-0.13,part:0.07},
    raffi:{width:0.34,jaw:0.25,front:0.18,back:-0.12,part:0.12},
    pakmul:{width:0.365,jaw:0.20,front:0.23,back:-0.10,part:-0.075},
  }[id];
  const face=useMemo(()=>{
    const g=new SphereGeometry(1,36,28), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const y=p.getY(i), jaw=1-profile.jaw*Math.max(0,-y);
      p.setXYZ(i,p.getX(i)*profile.width*jaw,p.getY(i)*0.43,p.getZ(i)*0.32*(0.94+0.06*jaw));
    }
    p.needsUpdate=true;g.computeVertexNormals();return g;
  },[id]);
  const hair=useMemo(()=>{
    const vertices:number[]=[], indices:number[]=[];
    const cols=64, rows=20;
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
      const a=i/cols*Math.PI*2, front=Math.cos(a), side=Math.sin(a);
      const lineY=profile.back+(profile.front-profile.back)*Math.pow((front+1)/2,1.35)
        +profile.part*side*Math.max(0,front)+0.012*Math.sin(7*a)*(id==='riel'?1:0.3);
      const maxPhi=Math.acos(Math.max(-1,Math.min(1,(lineY-0.015)/0.445)));
      const phi=0.001+(maxPhi-0.001)*j/rows;
      const ripple=1+0.012*Math.sin(11*a+phi*3)*(id==='riel'?1:0.35);
      vertices.push(profile.width*1.045*Math.sin(phi)*side*ripple+profile.part*0.12*Math.cos(phi),
        0.015+0.445*Math.cos(phi),0.334*Math.sin(phi)*front*ripple-0.012);
      if(j<rows&&i<cols) {const n=j*(cols+1)+i;indices.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1);}
    }
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;
  },[id]);
  const blink=(frame+Object.keys(colors).indexOf(id)*37)%137<4;
  const talk=speaking?0.35+0.65*Math.abs(Math.sin(frame*0.42)):0;
  return <group position={[0,2.35,0]} rotation={[0.025*Math.sin(frame/19),lookYaw+(speaking?0.08*Math.sin(frame/16):0),0.018*Math.sin(frame/27)]}>
    <mesh geometry={face}><meshStandardMaterial color={c.skin} roughness={0.75}/></mesh>
    {[-1,1].map(s=><group key={s}>
      <Oval p={[s*0.348,-0.025,0]} s={[0.087,0.13,0.077]} c={c.skin}/>
      <Oval p={[s*0.392,-0.025,0.045]} s={[0.035,0.071,0.025]} c="#aa694e"/>
    </group>)}
    <mesh geometry={hair}><meshStandardMaterial color={c.hair} roughness={0.79} side={DoubleSide}/></mesh>
    {id==='riel' && Array.from({length:5},(_,i)=>{
      const x=(i-2)*0.112;
      return <Oval key={i} p={[x*0.86,0.31+0.015*Math.cos(i*2),0.18-0.13*Math.abs(x)]}
        s={[0.052,0.077,0.060]} c={c.hair} r={[0.10,0,0.8]}/>;
    })}
    {(id==='raffi'||id==='pakmul') && Array.from({length:4},(_,i)=>{
      const x=(i-1.5)*0.105;
      return <Line key={i} points={[[x-0.075,0.28,0.21-Math.abs(x)*0.22],
        [x,0.35,0.17-Math.abs(x)*0.16],[x+0.065,0.38,0.08]]}
        radius={0.012} c={id==='pakmul'?'#505054':'#493438'}/>;
    })}
    {id==='hendrik' && Array.from({length:9},(_,i)=>{
      const x=(i-4)*0.071;
      return <Oval key={i} p={[x,0.29+0.018*Math.cos(i*2),0.20-0.22*Math.abs(x)]}
        s={[0.049,0.056,0.064]} c={c.hair}/>;
    })}
    {id==='pakmul' && [-1,1].map(s=><Oval key={s} p={[s*0.32,0.09,-0.025]} s={[0.052,0.18,0.19]} c="#77767a"/>)}
    {[-1,1].map(s=><group key={s}>
      <Oval p={[s*0.145,0.045,0.273]} s={[0.097,blink?0.009:0.060,0.052]} c="#fff1d8"/>
      {!blink && <>
        <Oval p={[s*0.145,0.045,0.316]} s={[0.039,0.049,0.023]} c="#382820"/>
        <Oval p={[s*0.145-0.011,0.062,0.334]} s={[0.012,0.014,0.009]} c="#fff8e9"/>
      </>}
      <Line points={[[s*0.055,0.16,0.286],[s*0.145,0.19,0.28],[s*0.24,0.15,0.235]]} radius={0.024} c={c.hair}/>
    </group>)}
    <Oval p={[0,-0.038,0.31]} s={[0.055,0.078,0.068]} c={c.skin}/>
    {talk>0.4
      ? <Oval p={[0,-0.19,0.265]} s={[0.092,0.025+talk*0.03,0.027]} c="#703d36"/>
      : <Line points={[[-0.09,-0.18,0.26],[0,-0.195,0.284],[0.09,-0.18,0.26]]} radius={0.014} c="#81453c"/>}
    {id==='pakmul' && <group>
      {[-1,1].map(s=><mesh key={s} position={[s*0.145,0.045,0.35]} rotation={[0,s*0.13,0]}>
        <torusGeometry args={[0.113,0.018,10,32]}/><meshStandardMaterial color="#343238" metalness={0.25}/>
      </mesh>)}
      <Line points={[[-0.04,0.06,0.35],[0,0.08,0.365],[0.04,0.06,0.35]]} radius={0.016} c="#343238"/>
      {[-1,1].map(s=><Line key={s} points={[[s*0.255,0.065,0.33],[s*0.35,0.065,0.17],[s*0.36,0.02,0]]} radius={0.014} c="#343238"/>)}
    </group>}
  </group>;
};

export const SculptedCharacter: React.FC<{id:CharacterId; frame:number; speaking:boolean; step:number; kick:number; lookYaw:number}> =
  ({id,frame,speaking,step,kick,lookYaw}) => {
  const c=colors[id];
  const batik=useMemo(()=>batikTexture(),[]);
  const torso=useMemo(()=>new LatheGeometry([
    new Vector2(0.29,0),new Vector2(0.325,0.04),new Vector2(0.33,0.19),
    new Vector2(0.35,0.46),new Vector2(0.39,0.68),new Vector2(0.38,0.75),
    new Vector2(0.29,0.81),new Vector2(0.15,0.85),
  ],36),[]);
  const gesture=speaking?0.4+0.2*Math.sin(frame*0.12):0;
  return <group>
    {[-1,1].map((s,i)=><group key={s} position={[s*0.18,1.12,0]} rotation={[s*step*0.48-(i?kick*0.95:0),0,s*0.025]}>
      <Segment p={[0,-0.26,0]} length={0.53} top={0.17} bottom={0.135} c={c.pants}/>
      <Oval p={[0,-0.52,0]} s={[0.135,0.14,0.135]} c={c.pants}/>
      <group position={[0,-0.52,0]} rotation={[-0.035,0,0]}>
        <Segment p={[0,-0.23,0]} length={0.46} top={0.14} bottom={0.115} c={c.pants}/>
        <Block p={[0,-0.49,0.10]} s={[0.29,0.16,0.53]} c="#293745" rad={0.075}/>
        <Block p={[0,-0.57,0.10]} s={[0.30,0.05,0.54]} c="#e5e3da" rad={0.022}/>
        {[-0.01,0.05,0.11].map(z=><Block key={z} p={[0,-0.405,z+0.07]} s={[0.15,0.018,0.025]} c="#e6dfce" rad={0.008}/>)}
      </group>
    </group>)}
    <group position={[0,1.08,0]} rotation={[0.025*Math.sin(frame/22),lookYaw*0.38+(speaking?0.06*Math.sin(frame/18):0),0.02*Math.sin(frame/25)]}>
      <Oval p={[0,0.035,0]} s={[0.33,0.125,0.205]} c={c.pants}/>
      <mesh position={[0,0.01,0]} scale={[1,1,0.63]} geometry={torso}>
        <meshStandardMaterial color={id==='pakmul'?'#ffffff':c.cloth} map={id==='pakmul'?batik:null} roughness={0.8}/>
      </mesh>
      <Segment p={[0,0.94,0]} length={0.25} top={0.15} bottom={0.16} c={c.skin}/>
      {id==='pakmul'?<group>
        <Block p={[0,0.73,0.205]} s={[0.055,0.19,0.025]} c="#357d77" rad={0.012}/>
        <Block p={[0.18,0.60,0.222]} s={[0.18,0.15,0.025]} c="#287d76" rad={0.016}/>
        {[0.22,0.4,0.58].map(y=><Oval key={y} p={[0,y,0.225]} s={[0.023,0.023,0.015]} c="#d4c7a4"/>)}
      </group>:id==='riel'||id==='raffi'?<group>
        <Block p={[0,0.42,0.207]} s={[0.21,0.72,0.035]} c="#e9e5da" rad={0.045}/>
        {[-1,1].map(s=><Block key={s} p={[s*0.15,0.63,0.22]} s={[0.11,0.32,0.035]}
          c={c.cloth} r={[0,0,s*0.27]} rad={0.018}/>)}
        <Block p={[-0.25,0.39,0.17]} s={[0.17,0.18,0.035]} c={c.cloth} rad={0.025}/>
        <Block p={[0.25,0.39,0.17]} s={[0.17,0.18,0.035]} c={c.cloth} rad={0.025}/>
      </group>:<group>
        <Oval p={[0,0.78,-0.11]} s={[0.30,0.17,0.18]} c={c.cloth}/>
        {[-1,1].map(s=><Block key={s} p={[s*0.10,0.62,0.226]} s={[0.025,0.27,0.025]} c={c.trim} rad={0.01}/>)}
        <Block p={[0,0.19,0.222]} s={[0.38,0.16,0.035]} c={c.cloth} rad={0.025}/>
      </group>}
      {id==='hendrik' && <group>
        <Block p={[0,0.42,-0.255]} s={[0.56,0.68,0.27]} c="#344d70" rad={0.13}/>
        {[-1,1].map(s=><Line key={s} points={[[s*0.25,0.18,0.13],[s*0.27,0.78,0.12],[s*0.25,0.85,-0.10],[s*0.23,0.58,-0.31]]} radius={0.045} c={c.trim}/>)}
      </group>}
      {id==='riel' && <Block p={[0,0.43,-0.25]} s={[0.48,0.59,0.25]} c="#345d61" rad={0.10}/>}
      {[-1,1].map((s,i)=><group key={s} position={[s*0.37,0.73,0]}
        rotation={[step*s*0.42-gesture*(i?0.8:0.35),0,s*(0.12+gesture*(i?0.65:0.2))]}>
        <Oval p={[0,0,0]} s={[0.145,0.15,0.15]} c={c.cloth}/>
        <Segment p={[0,-0.23,0]} length={0.46} top={0.14} bottom={0.105} c={c.cloth}/>
        <Oval p={[0,-0.45,0]} s={[0.107,0.11,0.107]} c={c.cloth}/>
        <group position={[0,-0.45,0]} rotation={[-0.18-gesture*0.5,0,0]}>
          <Segment p={[0,-0.19,0]} length={0.38} top={0.108} bottom={0.082} c={c.cloth}/>
          <Oval p={[0,-0.40,0]} s={[0.09,0.14,0.085]} c={c.skin}/>
          <Oval p={[-s*0.065,-0.39,0.04]} s={[0.041,0.085,0.045]} c={c.skin}/>
        </group>
      </group>)}
    </group>
    <Head id={id} frame={frame} speaking={speaking} lookYaw={lookYaw*0.62}/>
  </group>;
};
