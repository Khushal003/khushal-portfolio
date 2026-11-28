import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import { rig } from "../state/rig";

const FLOOR_Y = -2.2;

function Graphite({ args, position, rotation }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow userData={{ themeKey: "slab" }}>
      <boxGeometry args={args} />
      <meshStandardMaterial color="#12161b" metalness={0.85} roughness={0.38} envMapIntensity={0.7} />
    </mesh>
  );
}

// Open rectangular frame built from four slabs.
function Frame({ w, h, t, depth, position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      <Graphite args={[t, h, depth]} position={[-w / 2, 0, 0]} />
      <Graphite args={[t, h, depth]} position={[w / 2, 0, 0]} />
      <Graphite args={[w + t, t, depth]} position={[0, h / 2, 0]} />
      <Graphite args={[w + t, t, depth]} position={[0, -h / 2, 0]} />
    </group>
  );
}

function Floor({ isMobile }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, -4]} receiveShadow userData={{ themeKey: "floor" }}>
      <planeGeometry args={[60, 40]} />
      {isMobile ? (
        <meshStandardMaterial color="#0a0d11" metalness={0.8} roughness={0.35} envMapIntensity={0.5} />
      ) : (
        <MeshReflectorMaterial
          color="#0a0d11"
          metalness={0.6}
          roughness={0.85}
          resolution={512}
          blur={[400, 120]}
          mixBlur={1}
          mixStrength={22}
          mixContrast={1}
          depthScale={0.8}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          mirror={0}
        />
      )}
    </mesh>
  );
}

export default function Architecture({ isMobile }) {
  const group = useRef();
  const frameFar = useRef();
  const frameNear = useRef();

  useFrame(() => {
    // The environment drifts subtly as the story advances.
    const a = rig.arch;
    group.current.position.x = -a * 0.6;
    frameFar.current.rotation.y = a * 0.18;
    frameNear.current.rotation.y = -0.22 + a * 0.35;
    frameNear.current.position.x = -4.5 - a * 1.2;
  });

  return (
    <group ref={group}>
      <Floor isMobile={isMobile} />

      {/* Large frame behind the sculpture, with a pane of glass in it */}
      <group ref={frameFar} position={[0, 0.8, -6]}>
        <Frame w={9} h={8} t={0.35} depth={0.9} position={[0, 0, 0]} />
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[9, 8]} />
          <meshPhysicalMaterial
            color="#9fc2d6"
            metalness={0}
            roughness={0.05}
            transparent
            opacity={0.07}
            envMapIntensity={1.2}
            depthWrite={false}
          />
        </mesh>
        {/* thin accent line along the lower edge of the frame */}
        <mesh position={[0, -3.82, 0.46]}>
          <boxGeometry args={[9, 0.02, 0.02]} />
          <meshBasicMaterial color="#9cc9dd" toneMapped={false} />
        </mesh>
      </group>

      {/* Nearer frame, angled, left of centre */}
      <group ref={frameNear} position={[-4.5, 0.4, -2.5]} rotation={[0, -0.22, 0]}>
        <Frame w={2.6} h={6} t={0.18} depth={0.5} position={[0, 0, 0]} />
      </group>

      {/* Tall monoliths for scale */}
      <Graphite args={[1.3, 11, 1.3]} position={[8.5, 3.2, -7]} />
      <Graphite args={[1.1, 8, 1.1]} position={[-9, 1.8, -9]} />
      <Graphite args={[0.9, 13, 0.9]} position={[5.2, 4.3, -13]} />
      {!isMobile && <Graphite args={[1.6, 6, 1.6]} position={[-13, 0.8, -14]} />}
    </group>
  );
}
