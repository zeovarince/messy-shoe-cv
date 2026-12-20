import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame} from 'remotion';

// A camera lens built from concentric meshes. Motion is derived from the frame
// so Studio and rendered frames show the same geometry.
const Lens: React.FC<{phase: number; color: string}> = ({phase, color}) => (
  <group>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.24]}>
      <cylinderGeometry args={[1.02, 1.1, 0.65, 64]} />
      <meshStandardMaterial color="#182737" metalness={0.8} roughness={0.28} />
    </mesh>
    {[-0.54, -0.36, -0.17, 0.02, 0.12].map((z, i) => (
      <mesh key={z} position={[0, 0, z]}>
        <torusGeometry args={[1.04 - i * 0.012, 0.045, 12, 80]} />
        <meshStandardMaterial color={i === 3 ? color : '#42566a'} metalness={0.8} roughness={0.25} />
      </mesh>
    ))}
    {Array.from({length: 48}, (_, i) => {
      const a = i * Math.PI * 2 / 48;
      return <mesh key={i} position={[Math.cos(a) * 0.94, Math.sin(a) * 0.94, 0.15]} rotation={[0, 0, a]}>
        <boxGeometry args={[i % 4 === 0 ? 0.1 : 0.045, 0.015, 0.018]} />
        <meshStandardMaterial color={i % 4 === 0 ? color : '#7f91a3'} />
      </mesh>;
    })}
    <mesh position={[0, 0, 0.14]}>
      <sphereGeometry args={[0.84, 48, 24]} />
      <meshPhysicalMaterial color="#123d59" metalness={0.65} roughness={0.12} />
    </mesh>
    <group rotation={[0, 0, phase]}>
      {Array.from({length: 8}, (_, i) => {
        const a = i * Math.PI / 4;
        return <mesh key={i} position={[Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0.84]} rotation={[0, 0, a + 0.6]}>
          <boxGeometry args={[0.28, 0.035, 0.025]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.18} />
        </mesh>;
      })}
    </group>
    <mesh position={[0, 0, 0.94]}>
      <sphereGeometry args={[0.24, 32, 16]} />
      <meshPhysicalMaterial color="#071624" metalness={0.5} roughness={0.1} />
    </mesh>
  </group>
);

export const Lens3D: React.FC<{width: number; height: number; color?: string}> = ({width, height, color = '#25c2ae'}) => {
  const frame = useCurrentFrame();
  return <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 5], fov: 36}} style={{background: 'transparent'}}>
    <ambientLight intensity={1.3} />
    <directionalLight position={[3, 4, 5]} intensity={3} color="#b9e8ff" />
    <pointLight position={[-3, 1, 3]} intensity={18} color={color} />
    <group rotation={[0.16 * Math.sin(frame / 40), -0.32 + 0.16 * Math.sin(frame / 35), 0]}>
      <Lens phase={frame / 95} color={color} />
    </group>
  </ThreeCanvas>;
};
