import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { themeState, PALETTE } from "../state/theme";

// Eases the scene between the dark and light palettes. Meshes opt in with
// userData={{ themeKey: "slab" | "floor" }}.
export default function ThemeSync() {
  const { scene } = useThree();
  const a = useMemo(() => new THREE.Color(), []);
  const b = useMemo(() => new THREE.Color(), []);
  const out = useMemo(() => new THREE.Color(), []);
  const state = useMemo(() => ({ frames: 0 }), []);

  const mix = (key) => out.copy(a.set(PALETTE[key][0])).lerp(b.set(PALETTE[key][1]), themeState.t);

  const apply = () => {
    scene.background = scene.background || new THREE.Color();
    scene.background.copy(mix("bg"));
    if (scene.fog) scene.fog.color.copy(out);
    scene.traverse((o) => {
      const key = o.userData?.themeKey;
      if (key && o.material?.color) o.material.color.copy(mix(key));
    });
  };

  useFrame((_, delta) => {
    const diff = themeState.target - themeState.t;
    if (Math.abs(diff) > 0.001) {
      themeState.t += diff * Math.min(1, delta * 5);
      apply();
    } else if (themeState.t !== themeState.target) {
      themeState.t = themeState.target;
      apply();
    } else if (state.frames < 4) {
      state.frames += 1; // initial pass, once meshes have mounted
      apply();
    }
  });

  return null;
}
