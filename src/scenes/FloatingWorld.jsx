
import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Float,
  MeshDistortMaterial,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

// Main organic liquid sculpture
function LiquidSculpture() {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    meshRef.current.rotation.y += delta * 0.12;
    meshRef.current.rotation.z += delta * 0.07;

    meshRef.current.rotation.x = THREE.MathUtils.damp(
      meshRef.current.rotation.x,
      state.pointer.y * 0.15,
      2,
      delta
    );
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.65, 64]} />

      <MeshDistortMaterial
        color="#A88BFF"
        roughness={0.16}
        metalness={0.45}
        clearcoat={1}
        clearcoatRoughness={0.08}
        distort={0.42}
        speed={1.7}
      />
    </mesh>
  );
}

// Metallic orbital rings
function OrbitalRings() {
  const ringGroup = useRef();

  useFrame((state, delta) => {
    if (!ringGroup.current) return;

    ringGroup.current.rotation.y += delta * 0.13;
    ringGroup.current.rotation.z += delta * 0.08;
  });

  return (
    <group ref={ringGroup}>
      <mesh rotation={[1.1, 0.3, 0.4]}>
        <torusGeometry args={[2.15, 0.025, 16, 180]} />
        <meshStandardMaterial
          color="#FF70CA"
          metalness={0.8}
          roughness={0.2}
          emissive="#7D164E"
          emissiveIntensity={0.3}
        />
      </mesh>

      <mesh rotation={[0.4, 1.1, 0.8]}>
        <torusGeometry args={[2.45, 0.012, 12, 180]} />
        <meshStandardMaterial
          color="#70DFFF"
          metalness={0.8}
          roughness={0.2}
          emissive="#164C77"
          emissiveIntensity={0.4}
        />
      </mesh>

      <mesh rotation={[1.4, 0.7, 0.2]}>
        <torusGeometry args={[1.95, 0.018, 12, 180]} />
        <meshStandardMaterial
          color="#FFB36B"
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

// Abstract floating glass fragments
function GlassFragments() {
  const fragments = [
    { position: [-2.4, 1.5, 0.2], color: "#FF75C8", scale: 0.3 },
    { position: [2.4, 1.1, -0.5], color: "#6DE5FF", scale: 0.22 },
    { position: [-2.2, -1.4, -0.5], color: "#FFB16C", scale: 0.2 },
    { position: [2.2, -1.5, 0.3], color: "#A78BFA", scale: 0.28 },
    { position: [0.1, 2.7, -1], color: "#F8A5FF", scale: 0.16 },
  ];

  return (
    <>
      {fragments.map((item, index) => (
        <Float
          key={index}
          speed={1.2 + index * 0.2}
          floatIntensity={0.6}
          rotationIntensity={0.7}
        >
          <mesh position={item.position} scale={item.scale}>
            <octahedronGeometry args={[1, 1]} />
            <meshPhysicalMaterial
              color={item.color}
              metalness={0.3}
              roughness={0.12}
              clearcoat={1}
              transparent
              opacity={0.9}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

// Main scene composition
function Scene() {
  const sceneRef = useRef();
  const { size } = useThree();

  useFrame((state, delta) => {
    if (!sceneRef.current) return;

    const isMobile = size.width < 700;

    const targetX = isMobile ? 0 : 1.5;

    sceneRef.current.position.x = THREE.MathUtils.damp(
      sceneRef.current.position.x,
      targetX,
      3,
      delta
    );

    sceneRef.current.rotation.y = THREE.MathUtils.damp(
      sceneRef.current.rotation.y,
      state.pointer.x * 0.08,
      2,
      delta
    );
  });

  return (
    <group ref={sceneRef}>
      <Float
        speed={0.8}
        rotationIntensity={0.12}
        floatIntensity={0.2}
      >
        <LiquidSculpture />
      </Float>

      <OrbitalRings />

      <GlassFragments />
    </group>
  );
}

export default function FloatingWorld() {
  return (
    <div className="world-canvas">
      <Canvas
        camera={{
          position: [0, 0, 8],
          fov: 42,
        }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        {/* Background */}
        <color attach="background" args={["#17121F"]} />

        {/* Cinematic lighting */}
        <ambientLight intensity={0.8} />

        <directionalLight
          position={[4, 5, 5]}
          intensity={2.5}
          color="#FFFFFF"
        />

        <pointLight
          position={[-4, 2, 3]}
          intensity={35}
          color="#FF55BD"
        />

        <pointLight
          position={[4, -2, 2]}
          intensity={30}
          color="#587CFF"
        />

        <pointLight
          position={[0, 4, -3]}
          intensity={25}
          color="#FFAA62"
        />

        {/* Main objects */}
        <Scene />

        {/* Atmospheric particles */}
        <Sparkles
          count={100}
          scale={[10, 7, 6]}
          size={2}
          speed={0.25}
          opacity={0.55}
          color="#DCCBFF"
        />
      </Canvas>
    </div>
  );
}
