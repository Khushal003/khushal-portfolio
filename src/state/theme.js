// Mutable theme state shared with the WebGL scene (t: 0 = dark, 1 = light).
const initial =
  typeof document !== "undefined" && document.documentElement.dataset.theme === "light" ? 1 : 0;

export const themeState = { target: initial, t: initial };

// [dark, light]
export const PALETTE = {
  bg: ["#06080b", "#e8ecf0"],
  slab: ["#12161b", "#c7cfd6"],
  floor: ["#0a0d11", "#d6dce2"],
};
