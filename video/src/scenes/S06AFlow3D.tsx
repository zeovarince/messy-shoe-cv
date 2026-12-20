import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {Quaternion, Vector3} from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FLOW_CUES} from '../data/flowTiming';

type V = [number, number, number];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const t = clamp(x); return t*t*(3-2*t); };
const layers: V[][] = [0,1,2].map((layer) =>
  Array.from({length: [3, 4, 3][layer]}, (_, i): V => [
    -0.95 + layer * 0.95, 0.7 + (i - ([3,4,3][layer]-1)/2)*0.57, -0.4 + (i%2)*0.25
  ])
);
const Wire: React.FC<{a: V; b: V; color: string}> = ({a,b,color}) => {
  const {mid, length, rotation} = useMemo(() => {
    const start = new Vector3(...a), end = new Vector3(...b);
    const dir = end.clone().sub(start);
    return {mid: start.clone().addScaledVector(dir, 0.5), length: dir.length(),
      rotation: new Quaternion().setFromUnitVectors(new Vector3(0,1,0), dir.normalize())};
  }, [a,b]);
  return <mesh position={mid} quaternion={rotation}>
    <cylinderGeometry args={[0.012,0.012,length,8]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.22} />
  </mesh>;
};
const Rig: React.FC<{frame: number}> = ({frame}) => {
  const camera = useThree(s => s.camera);
  useLayoutEffect(() => {
    camera.position.set(0.6*Math.sin(frame/65), 2.8+0.12*Math.cos(frame/50), 10.1);
    camera.lookAt(0,0.65,0);
    camera.updateMatrixWorld();
  }, [camera,frame]);
  return null;
};
const Panel: React.FC<{x: number; color: string}> = ({x,color}) => <group position={[x,0.65,0]}>
  <mesh><boxGeometry args={[1.62,1.55,0.18]} /><meshStandardMaterial color="#172f48" metalness={0.4} roughness={0.38} /></mesh>
  <mesh position={[0,0,0.105]}><boxGeometry args={[1.45,1.38,0.04]} /><meshStandardMaterial color="#254c63" /></mesh>
  {[-0.7,0.7].map(y => <mesh key={y} position={[0,y,0.14]}><boxGeometry args={[1.4,0.035,0.03]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} /></mesh>)}
</group>;
const CameraInput: React.FC = () => <group position={[-3.25,0.65,0]} rotation={[0,-0.13,0]}>
  <Panel x={0} color="#65b5ff" />
  <mesh position={[0,0,0.16]} scale={[0.5,0.29,0.12]}><sphereGeometry args={[1,24,16]} /><meshStandardMaterial color="#f0bd66" /></mesh>
  <mesh position={[0,0.15,0.17]} scale={[0.27,0.19,0.1]}><sphereGeometry args={[1,24,16]} /><meshStandardMaterial color="#d88b42" /></mesh>
</group>;
export const S06AFlow3D: React.FC = () => {
  const frame=useCurrentFrame();
  const p=ease(frame/30);
  const active=FLOW_CUES.find(c=>frame>=c.from && frame<c.from+c.duration);
  return <AbsoluteFill style={{background:'#0b1423'}}>
    {FLOW_CUES.map(c=><Sequence key={c.file} from={c.from} durationInFrames={c.duration}>
      <Audio src={staticFile(c.file)} volume={1}/>
    </Sequence>)}
    <ThreeCanvas width={1920} height={1080} camera={{position:[0,2.8,10.1],fov:40,near:0.1,far:50}} style={{position:'absolute',inset:0}}>
      <color attach="background" args={['#0b1423']} />
      <ambientLight intensity={1.7} />
      <directionalLight position={[2,5,4]} intensity={2.7} color="#c2eaff" />
      <pointLight position={[-3,1,3]} intensity={15} color="#49a8ff" />
      <Rig frame={frame} />
      <group scale={0.92+0.08*p}>
        <CameraInput />
        <Panel x={3.25} color="#32c7a9" />
        <mesh position={[3.25,0.7,0.16]}><torusGeometry args={[0.36,0.075,12,40]} /><meshStandardMaterial color="#32c7a9" emissive="#18745f" /></mesh>
        {layers.map((layer,li) => <group key={li}>
          {layer.map((v,ni) => <mesh key={ni} position={v}>
            <sphereGeometry args={[0.15,20,16]} /><meshStandardMaterial color={li===1?'#ffbe62':'#49d4c2'} emissive={li===1?'#764018':'#125c55'} emissiveIntensity={0.65} />
          </mesh>)}
          {li<2 && layer.flatMap((a,ai) => layers[li+1].map((b,bi) => <Wire key={ai+':'+bi} a={a} b={b} color="#27736f" />))}
        </group>)}
        {[-2.15,2.15].map((x,i) => <group key={x} position={[x,0.65,0]}>
          <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.025,0.025,0.55,12]} /><meshStandardMaterial color="#66c8c3" emissive="#174e4d" /></mesh>
          <mesh position={[0.22,0,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[0.1,0.22,16]} /><meshStandardMaterial color="#66c8c3" /></mesh>
          <mesh position={[-0.25+((frame/45+i*0.5)%1)*0.5,0,0.04]}><sphereGeometry args={[0.06,12,12]} /><meshBasicMaterial color="#e3ffff" /></mesh>
        </group>)}
      </group>
      <gridHelper args={[18,36,'#265269','#183348']} position={[0,-0.85,0]} />
    </ThreeCanvas>
    <div style={{position:'absolute',top:54,left:70,color:'#72dbcb',fontFamily:'Arial',fontSize:22,fontWeight:800,letterSpacing:3}}>ARSITEKTUR · ALUR KLASIFIKASI</div>
    <div style={{position:'absolute',top:98,left:70,color:'#f1f5f7',fontFamily:'Arial',fontSize:56,fontWeight:800}}>Dari citra ke label</div>
    <div style={{position:'absolute',bottom:86,left:95,right:95,display:'flex',justifyContent:'space-around',textAlign:'center',fontFamily:'Arial',color:'#eef8fb'}}>
      {['Citra masukan','Model klasifikasi','Rapi / Berantakan'].map((s,i) => <div key={s} style={{width:'29%',fontSize:30,fontWeight:700,padding:'15px 4px',borderTop:'2px solid #32c7a9',color:active===FLOW_CUES[i]?'#63dfc5':'#eef8fb'}}>{i+1}. {s}</div>)}
    </div>
    {active && <div style={{position:'absolute',left:100,right:100,bottom:18,textAlign:'center',
      background:'rgba(6,11,20,0.9)',borderRadius:14,padding:'10px 22px',color:'#eef8fb',
      fontFamily:'Arial',fontSize:26,fontWeight:600}}>{active.text}</div>}
  </AbsoluteFill>;
};

