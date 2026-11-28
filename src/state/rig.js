// Shared, mutable "rig" — GSAP (ScrollTrigger) writes to it, R3F reads it
// every frame. Keeping it outside React means scrolling never re-renders.
//
// Per-scene keyframes. c* = camera position, t* = camera target,
// s* = sculpture position, s = sculpture scale, ry/rx = sculpture rotation,
// arch = architecture drift (0..1), fog = fog far distance.
const k = (cx, cy, cz, tx, ty, tz, sx, sy, sz, s, ry, rx, arch, fog) => ({
  cx, cy, cz, tx, ty, tz, sx, sy, sz, s, ry, rx, arch, fog,
});

export const KEYFRAMES = {
  desktop: [
    //  camera            target          sculpture          s    ry   rx   arch fog
    k(0, 0.5, 10, 0, 0.1, 0, -2.6, 0.2, 0, 0.85, 0.3, 0.1, 0, 34), //   hero (portrait on the right)
    k(-3.6, 0.8, 6.8, 0, 0.1, 0, 1.9, 0.1, 0, 1.25, 1.7, 0.2, 0.35, 30), // about
    k(4.2, 1.4, 6.4, -0.4, 0.2, 0, -2.3, 0.1, -1, 0.95, 3.1, -0.15, 0.7, 28), // skills
    k(0, 0.3, 11.5, 0, 0, 0, 0, 1.2, -7, 0.8, 4.4, 0, 1, 24), //     projects
    k(-2.4, -0.1, 8.2, 0.4, 0, 0, 2.5, -0.1, -1, 0.85, 5.5, 0.15, 0.6, 30), // background
    k(0, 1.0, 16, 0, 0.6, 0, 0, 0.8, -4, 0.8, 7.0, 0, 0.2, 22), //   contact
  ],
  mobile: [
    k(0, 0.2, 12, 0, -1.3, 0, 0, 1.2, 0, 0.65, 0.3, 0.1, 0, 32),
    k(-2, 0.6, 9.5, 0, -1.4, 0, 0, 0, 0, 1, 1.7, 0.2, 0.35, 28),
    k(2.5, 1, 9.5, 0, -1.4, 0, 0, 0, 0, 0.95, 3.1, -0.15, 0.7, 26),
    k(0, 0.3, 14, 0, 0, 0, 0, 1, -7, 0.7, 4.4, 0, 1, 24),
    k(-1.5, 0, 10, 0, -1.4, 0, 0, 0, -1, 0.8, 5.5, 0.15, 0.6, 28),
    k(0, 1, 17, 0, -0.5, 0, 0, 0.8, -4, 0.8, 7.0, 0, 0.2, 22),
  ],
};

export const rig = { ...KEYFRAMES.desktop[0], intro: 0 };

// Normalised pointer (-1..1). Stays 0 on touch devices.
export const pointer = { x: 0, y: 0 };
