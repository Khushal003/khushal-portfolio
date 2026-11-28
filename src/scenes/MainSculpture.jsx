import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import signatureUrl from "../assets/signature.webp";
import { themeState } from "../state/theme";
import { rig } from "../state/rig";

// Signature mark that replaces the old ribbon sculpture.
// It only turns when the page scrolls: rig.ry / rig.rx are written by GSAP
// ScrollTrigger, so there is no idle spin and no pointer tilt here.
const WIDTH = 4.8;
const ASPECT = 805 / 415;
const HEIGHT = WIDTH / ASPECT;
const LAYERS = 7; // stacked planes per side → gives the flat signature some thickness
const GAP = 0.012;

export default function MainSculpture({ isMobile }) {
  const root = useRef();
  const mats = useRef([]);
  const texture = useLoader(THREE.TextureLoader, signatureUrl);

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = isMobile ? 4 : 8;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.needsUpdate = true;
  }, [texture, isMobile]);

  const planes = useMemo(() => {
    const list = [];
    for (let i = 0; i < LAYERS; i++) {
      const outer = i === LAYERS - 1;
      const shade = outer ? 1 : 0.25 + 0.5 * (i / LAYERS); // inner layers darker = metal edge
      list.push({ z: i * GAP, back: false, shade, order: i });
      if (i > 0) list.push({ z: -i * GAP, back: true, shade, order: i });
    }
    // back face (outermost) so it reads correctly when seen from behind
    list.push({ z: -LAYERS * GAP, back: true, shade: 1, order: LAYERS });
    return list;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((state) => {
    const e = rig.intro;
    const introScale = 0.72 + 0.28 * e;
    root.current.position.set(rig.sx, rig.sy, rig.sz);
    root.current.scale.setScalar(rig.s * introScale);
    root.current.rotation.set(rig.rx, rig.ry + (1 - e) * 1.2, 0);

    // dark theme: keep the silver/blue as is. light theme: ink it dark so it stays visible.
    const t = themeState.t;
    mats.current.forEach((m) => {
      if (!m) return;
      const k = m.userData.shade;
      const dark = 1 - t * 0.88;
      m.color.setRGB(k * dark, k * dark, k * (dark + t * 0.02));
    });
  });

  return (
    <group ref={root}>
      {planes.map((p, i) => (
        <mesh
          key={i}
          position={[0, 0, p.z]}
          rotation={[0, p.back ? Math.PI : 0, 0]}
          renderOrder={p.order}
        >
          <planeGeometry args={[WIDTH, HEIGHT]} />
          <meshBasicMaterial
            ref={(el) => {
              if (el) {
                el.userData.shade = p.shade;
                mats.current[i] = el;
              }
            }}
            map={texture}
            transparent
            depthWrite={false}
            toneMapped={false}
            fog={false}
            side={THREE.FrontSide}
          />
        </mesh>
      ))}
    </group>
  );
}
