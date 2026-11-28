import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { rig, pointer } from "../state/rig";

// Reads the GSAP-driven rig, adds damped pointer parallax, and aims the camera.
export default function CameraRig({ isMobile }) {
  const { camera, scene } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const smooth = useMemo(() => ({ x: 0, y: 0 }), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-dt * 3.5);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    const fov = isMobile ? 42 : 32;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    // The camera also eases in from slightly further back during the intro.
    const introPull = (1 - rig.intro) * 3.5;
    camera.position.set(
      rig.cx + smooth.x * 0.5,
      rig.cy + smooth.y * 0.28,
      rig.cz + introPull
    );
    look.set(rig.tx + smooth.x * 0.12, rig.ty, rig.tz);
    camera.lookAt(look);

    if (scene.fog) scene.fog.far = rig.fog;
  });

  return null;
}
