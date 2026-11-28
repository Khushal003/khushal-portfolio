import { Environment, Lightformer } from "@react-three/drei";

// The chrome needs something to reflect. Instead of downloading an HDRI, the
// environment map is assembled from light panels (Lightformers) rendered once,
// so there is no external asset to break and no per-frame cost.
export default function Lighting({ isMobile }) {
  return (
    <>
      <Environment frames={1} resolution={isMobile ? 128 : 256}>
        {/* overhead strip: the long highlight that runs along each ribbon */}
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[0, 6, -3]} rotation-x={Math.PI / 2} scale={[16, 2.5, 1]} />
        {/* cool side panels */}
        <Lightformer form="rect" intensity={3} color="#bcd7ea" position={[-8, 1, 2]} rotation-y={Math.PI / 2} scale={[10, 5, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#8fb4cf" position={[8, 0, 0]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
        {/* far ring light, reads as a circular reflection */}
        <Lightformer form="ring" intensity={3.5} color="#e8f4ff" position={[0, 1, -9]} scale={6} />
        {/* floor bounce */}
        <Lightformer form="rect" intensity={1} color="#c9d6df" position={[0, -3, 4]} rotation-x={-Math.PI / 2} scale={[14, 6, 1]} />
      </Environment>

      <ambientLight intensity={0.2} />
      {/* key */}
      <directionalLight
        position={[5, 7, 5]}
        intensity={2.2}
        color="#f4f7fa"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />
      {/* fill */}
      <directionalLight position={[-6, 2, 4]} intensity={0.7} color="#6f8ba3" />
      {/* rim */}
      <pointLight position={[-3, 4, -7]} intensity={70} color="#bfe3f5" distance={26} />
      {/* accent */}
      <pointLight position={[4, -1, 3]} intensity={18} color="#9cc9dd" distance={14} />
    </>
  );
}
