import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Stars } from "@react-three/drei";
import * as THREE from "three";

type PortalConfig = {
  id: string;
  position: [number, number, number];
  color: string;
  label: string;
  enabled: boolean;
};

const portals: PortalConfig[] = [
  { id: "database", position: [-3, 0, -1], color: "#6fffe9", label: "DATABASE LAB", enabled: true },
  { id: "orderflow", position: [0, 0, -3.2], color: "#a78bfa", label: "ORDER FLOW LAB", enabled: true },
  { id: "incident", position: [3, 0, -1], color: "#f6ad75", label: "INCIDENT LAB", enabled: false }
];

function Portal({ portal, onEnter }: { portal: PortalConfig; onEnter: () => void }) {
  const color = portal.color;
  return (
    <group position={portal.position}>
      <mesh position={[0, 1.15, 0]}>
        <torusGeometry args={[0.78, 0.055, 16, 80]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={portal.enabled ? 2.2 : 0.8} />
      </mesh>
      <mesh position={[0, 1.15, -0.04]}>
        <circleGeometry args={[0.72, 48]} />
        <meshBasicMaterial color={color} transparent opacity={portal.enabled ? 0.14 : 0.06} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.12, 48]} />
        <meshStandardMaterial color="#18243a" metalness={0.7} roughness={0.25} />
      </mesh>
      <pointLight position={[0, 1.2, 0.5]} color={color} intensity={portal.enabled ? 2 : 0.7} distance={4} />
      <Html position={[0, 2.2, 0]} center distanceFactor={8}>
        <button className={`portal-label ${portal.enabled ? "" : "portal-disabled"}`} onClick={onEnter} disabled={!portal.enabled}>
          {portal.label}<span>{portal.enabled ? "ENTER LAB ↗" : "IN DEVELOPMENT"}</span>
        </button>
      </Html>
    </group>
  );
}

function Headquarters() {
  return <group position={[0,0,-7.1]}>
    <mesh position={[0,1.5,0]} castShadow><boxGeometry args={[5,3,2.1]}/><meshStandardMaterial color="#14263a" metalness={0.55}/></mesh>
    <mesh position={[0,3.15,0]} rotation={[0,0,Math.PI/4]}><coneGeometry args={[3.7,1.5,4]}/><meshStandardMaterial color="#263b54"/></mesh>
    <mesh position={[0,1.55,1.06]}><planeGeometry args={[3.8,1.7]}/><meshBasicMaterial color="#103044"/></mesh>
    {[-1.4,-0.45,0.45,1.4].map(x=><mesh key={x} position={[x,1.6,1.09]}><boxGeometry args={[0.55,1.1,0.03]}/><meshBasicMaterial color="#62e9d4" transparent opacity={0.55}/></mesh>)}
    <mesh position={[0,0.55,1.1]}><boxGeometry args={[0.8,1.1,0.08]}/><meshStandardMaterial color="#6fffe9" emissive="#36cbb9" emissiveIntensity={0.5}/></mesh>
    <Html position={[0,4.2,0]} center><div className="hq-sign">YOUR HQ <span>TECH UNIVERSE</span></div></Html>
  </group>;
}
function CityBlock({ position, size, accent }: { position: [number, number, number]; size: [number, number, number]; accent: string }) {
  return (
    <group position={position}>
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#111f32" metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0, size[1] + 0.015, 0]}>
        <boxGeometry args={[size[0] * 0.82, 0.035, size[2] * 0.82]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      {Array.from({ length: 3 }).map((_, index) => (
        <mesh key={index} position={[0, 0.45 + index * 0.55, size[2] / 2 + 0.012]}>
          <boxGeometry args={[size[0] * 0.62, 0.055, 0.025]} />
          <meshBasicMaterial color={accent} transparent opacity={0.72} />
        </mesh>
      ))}
    </group>
  );
}

function Walkway({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, -0.015, 0]}>
        <boxGeometry args={[1.15, 0.035, 5.2]} />
        <meshStandardMaterial color="#14263a" metalness={0.55} roughness={0.4} />
      </mesh>
      {[-0.48, 0.48].map((x) => (
        <mesh key={x} position={[x, 0.012, 0]}>
          <boxGeometry args={[0.025, 0.025, 5]} />
          <meshBasicMaterial color="#3b9c9b" />
        </mesh>
      ))}
    </group>
  );
}

function Avatar({ onNearbyChange, onEnter }: { onNearbyChange: (portal: PortalConfig | null) => void; onEnter: (portalId: string) => void }) {
  const group = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector3(0, 0, 1.6));
  const keys = useRef(new Set<string>());
  const { camera } = useThree();
  const cameraTarget = useRef(new THREE.Vector3());
  const lastNearby = useRef<string | null>(null);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "e"].includes(event.key.toLowerCase())) {
        if ((event.target as HTMLElement)?.tagName !== "TEXTAREA" && (event.target as HTMLElement)?.tagName !== "INPUT") event.preventDefault();
      }
      keys.current.add(event.key.toLowerCase());
      if (event.key.toLowerCase() === "e") {
        const nearest = portals.find((portal) => portal.enabled && position.current.distanceTo(new THREE.Vector3(portal.position[0], 0, portal.position[2])) < 1.9);
        if (nearest) onEnter(nearest.id);
      }
    };
    const up = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [onEnter]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const direction = new THREE.Vector3(
      Number(keys.current.has("d") || keys.current.has("arrowright")) - Number(keys.current.has("a") || keys.current.has("arrowleft")),
      0,
      Number(keys.current.has("s") || keys.current.has("arrowdown")) - Number(keys.current.has("w") || keys.current.has("arrowup"))
    );
    if (direction.lengthSq() > 0) {
      direction.normalize();
      position.current.addScaledVector(direction, Math.min(delta, 0.05) * 3.2);
      position.current.x = THREE.MathUtils.clamp(position.current.x, -9, 9);
      position.current.z = THREE.MathUtils.clamp(position.current.z, -8, 8);
      group.current.rotation.y = Math.atan2(direction.x, direction.z);
    }
    group.current.position.copy(position.current);
    const nearest = portals.find((portal) => position.current.distanceTo(new THREE.Vector3(portal.position[0], 0, portal.position[2])) < 2.1) ?? null;
    if ((nearest?.id ?? null) !== lastNearby.current) {
      lastNearby.current = nearest?.id ?? null;
      onNearbyChange(nearest);
    }
    cameraTarget.current.set(position.current.x, 4.4, position.current.z + 7);
    camera.position.lerp(cameraTarget.current, 1 - Math.exp(-4 * delta));
    camera.lookAt(position.current.x, 0.9, position.current.z - 1.2);
  });

  return (
    <group ref={group} position={[0, 0, 1.6]}>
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
  );
}

export default function World({ onEnterLab, onEnterFlow }: { onEnterLab: () => void; onEnterFlow: () => void }) {
  const [nearby, setNearby] = useState<PortalConfig | null>(null);
  return (
    <div className="world-canvas">
      <Canvas camera={{ position: [0, 4.4, 8.6], fov: 48 }} shadows>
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
        <Headquarters />\n        <Walkway position={[-3, 0.02, 2.1]} rotation={0} />
        <Walkway position={[0, 0.02, 2.1]} rotation={0} />
        <Walkway position={[3, 0.02, 2.1]} rotation={0} />
        <CityBlock position={[-7.2, 0, -2.4]} size={[2.1, 3.6, 2.1]} accent="#397f91" />
        <CityBlock position={[-6.2, 0, 3.5]} size={[1.3, 2.3, 1.5]} accent="#397f91" />
        <CityBlock position={[7.2, 0, -2.4]} size={[2.1, 4.5, 2.1]} accent="#8c6fc0" />
        <CityBlock position={[6.3, 0, 3.7]} size={[1.4, 2.8, 1.5]} accent="#8c6fc0" />
        {portals.map((portal) => (
          <Portal key={portal.id} portal={portal} onEnter={portal.id === "orderflow" ? onEnterFlow : portal.enabled ? onEnterLab : () => undefined} />
        ))}
        <Avatar onNearbyChange={setNearby} onEnter={(id) => id === "orderflow" ? onEnterFlow() : onEnterLab()} />
      </Canvas>
      <div className="movement-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE <span>•</span> <kbd>E</kbd> ENTER PORTAL <span>•</span> CAMERA FOLLOWS AVATAR</div>
      {nearby && (
        <div className="nearby-prompt">
          <strong>{nearby.label}</strong>
          <span>{nearby.enabled ? "Press E to enter" : "Laboratory in development"}</span>
        </div>
      )}
    </div>
  );
}
