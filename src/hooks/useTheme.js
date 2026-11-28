import { useCallback, useEffect, useState } from "react";
import { themeState } from "../state/theme";

export default function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    themeState.target = theme === "light" ? 1 : 0;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#e8ecf0" : "#06080b");
    try { localStorage.setItem("theme", theme); } catch { /* private mode */ }
  }, [theme]);

  const toggle = useCallback(() => {
    const root = document.documentElement;
    root.classList.add("theme-anim"); // lets colours cross-fade only during the switch
    setTimeout(() => root.classList.remove("theme-anim"), 800);
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggle };
}
