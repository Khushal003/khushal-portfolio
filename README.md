# Khushal Kamble — Portfolio (v5)

Vite + React + GSAP + Lenis + **Three.js**.

```
npm install
npm run dev      # local
npm run build    # production build → dist/
```

## What's new in v5
- **3D robot** (`src/robot.js`, `src/stage.js`): built in code, no model file. He rolls to a different spot in every section,
  leans and spins his wheel with scroll speed, follows your cursor with his eyes, blinks, waves, talks in a speech bubble,
  and does a flip + confetti when you click him.
- **Projects now sit above Skills.** Each project image is a WebGL plane (`src/planes.js`): ripple on hover, scroll-bend, RGB split, noisy wipe reveal, 3D tilt.
- **Skills are logo cards** (`src/skillIcons.js`) that fly in with a 3D flip and tilt/glow under the cursor.
- **Custom cursor** (`src/cursor.js`): dot + ring, coloured particle trail, click bursts, "View" label on projects, magnetic buttons.
- **Colour**: every section has its own accent (`data-acc` in `App.jsx`); the cursor, bars, bubble and the robot's rim light follow it.
- Floating 3D shapes in the hero, drifting colour dust that reacts to the mouse.

## Editing
- Text: `src/data.js`
- Skill logos / card colours: `src/skillIcons.js` (add a skill in `data.js`, then an entry here)
- Where the robot stands: `<BotSlot pose face say />` in `src/App.jsx` (poses: wave, present, point, think, cheer, rest)
- Project screenshots: `src/assets/projects/<project-id>.jpg|png|webp`
- Colours / spacing: `src/styles.css`
- If WebGL is unavailable the page still works without the robot and the 3D images.
