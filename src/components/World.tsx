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

// Keep the world focused on the working demo portal for now.
const portals: PortalConfig[] = [
  { id: "orderflow", position: [0, 0, -3.2], color: "#a78bfa", label: "ORDER FLOW LAB", enabled: true }
];

function Portal({ portal, onEnter }: { portal: PortalConfig; onEnter: () => void }) {
  const color = portal.color;
  return (
    <group position={portal.position}>
      <mesh position={[0, 1.15, 0]}>
        <torusGeometry args={[0.9, 0.065, 16, 96]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} />
      </mesh>
      <mesh position={[0, 1.15, -0.045]}>
        <circleGeometry args={[0.82, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[1.02, 1.02, 0.14, 48]} />
        <meshStandardMaterial color="#18243a" metalness={0.7} roughness={0.25} />
      </mesh>
      <pointLight position={[0, 1.2, 0.5]} color={color} intensity={2.4} distance={5} />
      <Html position={[0, 2.35, 0]} center distanceFactor={8}>
        <button className="portal-label" onClick={onEnter}>
          {portal.label}<span>OPEN SIMULATOR ↗</span>
        </button>
      </Html>
    </group>
  );
}

function Avatar({
  onNearbyChange,
  onEnter
}: {
  onNearbyChange: (portal: PortalConfig | null) => void;
  onEnter: (portalId: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector3(0, 0, 1.6));
  const keys = useRef(new Set<string>());
  const { camera, gl } = useThree();
  const cameraTarget = useRef(new THREE.Vector3());
  const lastNearby = useRef<string | null>(null);
  const yaw = useRef(0);
  const pitch = useRef(0.38);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "e"].includes(key)) {
        const target = event.target as HTMLElement | null;
        if (target?.tagName !== "TEXTAREA" && target?.tagName !== "INPUT") event.preventDefault();
      }
      keys.current.add(key);
      if (key === "e") {
        const nearest = portals.find((portal) =>
          portal.enabled &&
          position.current.distanceTo(new THREE.Vector3(portal.position[0], 0, portal.position[2])) < 1.9
        );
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

  useEffect(() => {
    const element = gl.domElement;
    const pointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging.current = true;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      element.setPointerCapture(event.pointerId);
      element.style.cursor = "grabbing";
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging.current) return;
      const deltaX = event.clientX - lastPointer.current.x;
      const deltaY = event.clientY - lastPointer.current.y;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      yaw.current -= deltaX * 0.006;
      pitch.current = THREE.MathUtils.clamp(pitch.current + deltaY * 0.004, -0.05, 1.05);
    };
    const pointerUp = () => {
      dragging.current = false;
      element.style.cursor = "grab";
    };
    const contextMenu = (event: Event) => event.preventDefault();

    element.style.cursor = "grab";
    element.addEventListener("pointerdown", pointerDown);
    element.addEventListener("pointermove", pointerMove);
    element.addEventListener("pointerup", pointerUp);
    element.addEventListener("pointercancel", pointerUp);
    element.addEventListener("contextmenu", contextMenu);
    return () => {
      element.style.cursor = "";
      element.removeEventListener("pointerdown", pointerDown);
      element.removeEventListener("pointermove", pointerMove);
      element.removeEventListener("pointerup", pointerUp);
      element.removeEventListener("pointercancel", pointerUp);
      element.removeEventListener("contextmenu", contextMenu);
    };
  }, [gl]);

  useFrame((_, delta) => {
    if (!group.current) return;

    const direction = new THREE.Vector3(
      Number(keys.current.has("d") || keys.current.has("arrowright")) -
        Number(keys.current.has("a") || keys.current.has("arrowleft")),
      0,
      Number(keys.current.has("s") || keys.current.has("arrowdown")) -
        Number(keys.current.has("w") || keys.current.has("arrowup"))
    );

    if (direction.lengthSq() > 0) {
      direction.normalize();
      position.current.addScaledVector(direction, Math.min(delta, 0.05) * 3.2);
      position.current.x = THREE.MathUtils.clamp(position.current.x, -9, 9);
      position.current.z = THREE.MathUtils.clamp(position.current.z, -8, 8);
      group.current.rotation.y = Math.atan2(direction.x, direction.z);
    }

    group.current.position.copy(position.current);

    const nearest = portals.find((portal) =>
      position.current.distanceTo(new THREE.Vector3(portal.position[0], 0, portal.position[2])) < 2.1
    ) ?? null;
    if ((nearest?.id ?? null) !== lastNearby.current) {
      lastNearby.current = nearest?.id ?? null;
      onNearbyChange(nearest);
    }

    const distance = 7;
    const horizontalDistance = distance * Math.cos(pitch.current);
    cameraTarget.current.set(
      position.current.x + Math.sin(yaw.current) * horizontalDistance,
      position.current.y + 1.1 + Math.sin(pitch.current) * distance,
      position.current.z + Math.cos(yaw.current) * horizontalDistance
    );
    camera.position.lerp(cameraTarget.current, 1 - Math.exp(-5 * delta));
    camera.lookAt(position.current.x, position.current.y + 1.05, position.current.z);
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

export default function World({
  onEnterLab,
  onEnterFlow
}: {
  onEnterLab: () => void;
  onEnterFlow: () => void;
}) {
  const [nearby, setNearby] = useState<PortalConfig | null>(null);

  return (
    <div className="world-canvas">
      <Canvas camera={{ position: [0, 3.7, 8.1], fov: 48 }} shadows>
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
        {portals.map((portal) => (
          <Portal key={portal.id} portal={portal} onEnter={portal.id === "orderflow" ? onEnterFlow : onEnterLab} />
        ))}
        <Avatar onNearbyChange={setNearby} onEnter={(id) => id === "orderflow" ? onEnterFlow() : onEnterLab()} />
      </Canvas>
      <div className="movement-hint">
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE
        <span>•</span> DRAG MOUSE TO ROTATE CAMERA
        <span>•</span> <kbd>E</kbd> OPEN PORTAL
      </div>
      {nearby && (
        <div className="nearby-prompt">
          <strong>{nearby.label}</strong>
          <span>Press E to open simulator</span>
        </div>
      )}
    </div>
  );
}
