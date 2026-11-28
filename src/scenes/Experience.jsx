import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import Lighting from "./Lighting";
import MainSculpture from "./MainSculpture";
import Architecture from "./Architecture";
import CameraRig from "./CameraRig";
import ThemeSync from "./ThemeSync";
import { pointer } from "../state/rig";

// One persistent Canvas for the whole page.
export default function Experience({ isMobile, reducedMotion, finePointer }) {
  useEffect(() => {
    if (!finePointer) return undefined;
    const onMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [finePointer]);

  return (
    <div className="world-canvas" aria-hidden="true">
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        camera={{ position: [0, 0.5, 13], fov: 32, near: 0.1, far: 80 }}
        gl={{ antialias: !isMobile, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#06080b"]} />
        <fog attach="fog" args={["#06080b", 12, 34]} />
        <Suspense fallback={null}>
          <Lighting isMobile={isMobile} />
          <Architecture isMobile={isMobile} />
          <MainSculpture isMobile={isMobile} reducedMotion={reducedMotion} />
          {!isMobile && !reducedMotion && (
            <Sparkles count={50} scale={[16, 9, 10]} position={[0, 1, -2]} size={1.6} speed={0.15} opacity={0.45} color="#bcd7ea" />
          )}
        </Suspense>
        <CameraRig isMobile={isMobile} />
        <ThemeSync />
      </Canvas>
    </div>
  );
}
