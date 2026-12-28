import { Canvas } from "@react-three/fiber";
import { Float, Html, OrbitControls, Stars } from "@react-three/drei";

function Portal({ position, color, label, onClick }: { position: [number, number, number]; color: string; label: string; onClick: () => void }) {
  return (
    <group position={position} onClick={(event) => { event.stopPropagation(); onClick(); }}>
      <mesh position={[0, 1.15, 0]}>
        <torusGeometry args={[0.78, 0.055, 16, 80]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} />
      </mesh>
      <mesh position={[0, 1.15, -0.04]}>
        <circleGeometry args={[0.72, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.12} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.12, 48]} />
        <meshStandardMaterial color="#18243a" metalness={0.7} roughness={0.25} />
      </mesh>
      <pointLight position={[0, 1.2, 0.5]} color={color} intensity={2} distance={4} />
      <Html position={[0, 2.2, 0]} center distanceFactor={8}>
        <button className="portal-label" onClick={(event) => { event.stopPropagation(); onClick(); }}>{label}<span>ENTER LAB ↗</span></button>
      </Html>
    </group>
  );
}

function Avatar() {
  return (
    <Float speed={1.5} floatIntensity={0.25}>
      <group position={[0, 0.1, 1.6]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <capsuleGeometry args={[0.28, 0.62, 6, 12]} />
          <meshStandardMaterial color="#b6c8ff" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.42, 0]}>
          <sphereGeometry args={[0.23, 24, 24]} />
          <meshStandardMaterial color="#e2eaff" metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.43, 0.2]}>
          <boxGeometry args={[0.22, 0.045, 0.04]} />
          <meshBasicMaterial color="#6fffe9" />
        </mesh>
        <pointLight position={[0, 1.5, 0.3]} color="#6fffe9" intensity={0.5} distance={2} />
      </group>
    </Float>
  );
}

export default function World({ onEnterLab }: { onEnterLab: () => void }) {
  return (
    <div className="world-canvas">
      <Canvas camera={{ position: [7, 5.2, 9], fov: 42 }} shadows>
        <color attach="background" args={["#070b14"]} />
        <fog attach="fog" args={["#070b14", 12, 28]} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[5, 8, 4]} intensity={1.2} castShadow />
        <Stars radius={70} depth={35} count={1200} factor={2} saturation={0.25} fade speed={0.5} />
        <gridHelper args={[24, 48, "#20344c", "#142238"]} position={[0, -0.02, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
          <planeGeometry args={[24, 24]} />
          <meshStandardMaterial color="#0b1322" metalness={0.45} roughness={0.65} />
        </mesh>
        <Portal position={[-3, 0, -1]} color="#6fffe9" label="DATABASE LAB" onClick={onEnterLab} />
        <Portal position={[0, 0, -3.2]} color="#a78bfa" label="AUTOMATION LAB" onClick={onEnterLab} />
        <Portal position={[3, 0, -1]} color="#f6ad75" label="INCIDENT LAB" onClick={onEnterLab} />
        <Avatar />
        <OrbitControls makeDefault minDistance={5} maxDistance={16} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
      <div className="world-hint">DRAG TO LOOK AROUND <span>•</span> SCROLL TO ZOOM <span>•</span> SELECT A PORTAL</div>
    </div>
  );
}