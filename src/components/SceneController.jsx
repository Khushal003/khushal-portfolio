
import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

export default function SceneController({
  sculpture,
  portal,
  drift,
}) {
  const { camera } = useThree();

  const target = useMemo(
    () => new THREE.Vector3(0, 0, 0),
    []
  );

  useFrame(() => {
    camera.lookAt(target);
  });

  useLayoutEffect(() => {
    const media = gsap.matchMedia();

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: ".story",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        });

        // Scene 1: Opening composition
        timeline.to(
          camera.position,
          {
            x: 1.1,
            y: 0.1,
            z: 6.7,
            duration: 1,
            ease: "none",
          },
          0
        );

        timeline.to(
          sculpture.current.rotation,
          {
            y: Math.PI * 0.55,
            z: 0.15,
            duration: 1,
            ease: "none",
          },
          0
        );

        timeline.to(
          target,
          {
            x: 0.25,
            y: 0,
            duration: 1,
            ease: "none",
          },
          0
        );

        // Scene 2: Move around the sculpture
        timeline.to(
          camera.position,
          {
            x: -1.6,
            y: 0.25,
            z: 6.1,
            duration: 1,
            ease: "none",
          },
          1
        );

        timeline.to(
          sculpture.current.rotation,
          {
            y: Math.PI * 1.25,
            x: 0.18,
            duration: 1,
            ease: "none",
          },
          1
        );

        timeline.to(
          portal.current.rotation,
          {
            z: -0.13,
            duration: 1,
            ease: "none",
          },
          1
        );

        timeline.to(
          target,
          {
            x: -0.3,
            y: 0.1,
            duration: 1,
            ease: "none",
          },
          1
        );

        // Scene 3: Pull back for the work section
        timeline.to(
          camera.position,
          {
            x: 0.7,
            y: 0.5,
            z: 8,
            duration: 1,
            ease: "none",
          },
          2
        );

        timeline.to(
          sculpture.current.rotation,
          {
            y: Math.PI * 2,
            x: 0,
            duration: 1,
            ease: "none",
          },
          2
        );

        timeline.to(
          target,
          {
            x: 0,
            y: -0.1,
            duration: 1,
            ease: "none",
          },
          2
        );

        // Scene 4: Closing composition
        timeline.to(
          camera.position,
          {
            x: 0,
            y: 0,
            z: 9,
            duration: 1,
            ease: "none",
          },
          3
        );

        timeline.to(
          sculpture.current.rotation,
          {
            y: Math.PI * 2.35,
            z: -0.1,
            duration: 1,
            ease: "none",
          },
          3
        );

        return () => {
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      }
    );

    media.add(
      "(prefers-reduced-motion: reduce)",
      () => {
        camera.position.set(0, 0.1, 8);
        camera.lookAt(0, 0, 0);
      }
    );

    return () => media.revert();
  }, [camera, sculpture, portal, drift, target]);

  return null;
}
