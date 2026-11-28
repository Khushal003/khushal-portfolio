
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import SceneController from "../components/SceneController";

function createRibbon(points, radius = 0.09) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((point) => new THREE.Vector3(...point)),
    false,
    "catmullrom",
    0.5
  );

  return new THREE.TubeGeometry(curve, 180, radius, 16, false);
}

function MetallicSculpture() {
  const group = useRef();

  const geometries = useMemo(() => {
    return [
      createRibbon([
        [-0.9, -1.25, 0],
        [-1.15, -0.45, 0.25],
        [-0.55, 0.25, 0.5],
        [0.25, 0.75, 0.1],
        [0.95, 0.2, -0.2],
        [0.75, -0.65, -0.35],
        [0.1, -1.15, 0],
      ], 0.105),

      createRibbon([
        [0.75, -1.1, 0.15],
        [1.05, -0.3, -0.2],
        [0.45, 0.45, -0.45],
        [-0.4, 0.95, -0.15],
        [-0.85, 0.35, 0.25],
        [-0.45, -0.45, 0.45],
        [0.25, -0.9, 0.1],
      ], 0.075),

      createRibbon([
        [-0.2, -1.1, 0.5],
        [0.45, -0.5, 0.55],
        [0.85, 0.3, 0.15],
        [0.2, 1.1, -0.2],
        [-0.65, 0.65, -0.45],
        [-0.8, -0.2, -0.1],
        [-0.2, -1.1, 0.5],
      ], 0.055),
    ];
  }, []);

  const chromeMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#dce7f2",
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.5,
      }),
    []
  );

  return (
    <group ref={group}>
      {geometries.map((geometry, index) => (
        <mesh
          key={index}
          geometry={geometry}
          material={chromeMaterial}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

function ArchitecturalPortal() {
  const portal = useRef();

  const portalMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#8da6bb",
        metalness: 0.85,
        roughness: 0.22,
        clearcoat: 1,
      }),
    []
  );

  return (
    <group ref={portal} position={[0, 0, -0.85]}>
      {/* Main architectural ring */}
      <mesh
        geometry={new THREE.TorusGeometry(1.65, 0.035, 20, 160)}
        material={portalMaterial}
        scale={[0.85, 1.35, 1]}
      />

      {/* Inner fine ring */}
      <mesh
        geometry={new THREE.TorusGeometry(1.48, 0.009, 12, 160)}
        material={portalMaterial}
        scale={[0.85, 1.35, 1]}
        position={[0, 0, 0.08]}
      />

      {/* Vertical architectural beams */}
      <mesh position={[-1.42, 0, -0.15]}>
        <boxGeometry args={[0.025, 4.3, 0.025]} />
        <meshStandardMaterial
          color="#a3b2c1"
          metalness={0.85}
          roughness={0.35}
        />
      </mesh>

      <mesh position={[1.42, 0, -0.15]}>
        <boxGeometry args={[0.025, 4.3, 0.025]} />
        <meshStandardMaterial
          color="#a3b2c1"
          metalness={0.85}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function GlassFragments() {
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#a9c8dc",
        metalness: 0.15,
        roughness: 0.08,
        transmission: 0.7,
        thickness: 1,
        ior: 1.45,
        transparent: true,
        opacity: 0.85,
      }),
    []
  );

  const fragments = [
    [-2.1, 1.3, -0.5, 0.23],
    [2.1, 0.8, -0.2, 0.17],
    [-1.9, -1.3, 0.3, 0.15],
    [1.9, -1.1, -0.4, 0.2],
    [0.2, 2.2, -0.8, 0.12],
  ];

  return (
    <group>
      {fragments.map(([x, y, z, scale], index) => (
        <Float
          key={index}
          speed={0.8 + index * 0.12}
          rotationIntensity={0.5}
          floatIntensity={0.35}
        >
          <mesh
            position={[x, y, z]}
            rotation={[0.4 + index, 0.7, 0.2]}
            scale={scale}
            material={material}
          >
            <octahedronGeometry args={[1, 0]} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function Stage() {
  const stage = useRef();

  return (
    <group ref={stage}>
      {/* Ground plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2.05, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          color="#090d14"
          metalness={0.55}
          roughness={0.4}
        />
      </mesh>

      {/* Sculpture pedestal */}
      <mesh position={[0, -1.88, 0]} castShadow>
        <cylinderGeometry args={[0.88, 1.05, 0.18, 96]} />
        <meshPhysicalMaterial
          color="#202b37"
          metalness={0.9}
          roughness={0.22}
          clearcoat={1}
        />
      </mesh>

      <mesh position={[0, -1.77, 0]}>
        <torusGeometry args={[0.83, 0.018, 12, 96]} />
        <meshStandardMaterial
          color="#a9c8dc"
          metalness={0.9}
          roughness={0.18}
          emissive="#243b4d"
          emissiveIntensity={0.3}
        />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  const sculpture = useRef();
  const portal = useRef();
  const drift = useRef();

  useFrame((state, delta) => {
    if (drift.current) {
      drift.current.rotation.y += delta * 0.035;
    }

    if (sculpture.current) {
      sculpture.current.rotation.x =
        THREE.MathUtils.lerp(
          sculpture.current.rotation.x,
          state.pointer.y * 0.07,
          0.025
        );

      sculpture.current.rotation.z =
        THREE.MathUtils.lerp(
          sculpture.current.rotation.z,
          -state.pointer.x * 0.07,
          0.025
        );
    }
  });

  return (
    <>
      <color attach="background" args={["#080b12"]} />
      <fog attach="fog" args={["#080b12", 9, 24]} />

      {/* Environment reflections are important for the chrome material */}
      <Environment preset="studio" />

      <ambientLight intensity={0.45} />

      <directionalLight
        position={[4, 5, 5]}
        intensity={2.1}
        color="#dcecff"
      />

      <spotLight
        position={[-4, 3, 3]}
        intensity={55}
        angle={0.55}
        penumbra={1}
        color="#79a6c9"
      />

      <pointLight
        position={[3, -1, 2]}
        intensity={12}
        color="#d2e9ff"
      />

      <pointLight
        position={[-3, -1, -2]}
        intensity={8}
        color="#546e91"
      />

      <group ref={drift}>
        <ArchitecturalPortal />

        <group ref={sculpture} position={[0, 0.05, 0.2]}>
          <MetallicSculpture />
        </group>

        <GlassFragments />
        <Stage />
      </group>

      <Sparkles
        count={45}
        scale={[6, 5, 4]}
        size={1.2}
        speed={0.12}
        opacity={0.3}
        color="#b5d5ed"
      />

      <SceneController
        sculpture={sculpture}
        portal={portal}
        drift={drift}
      />
    </>
  );
}
