# Khushal Kamble — Portfolio

React + Vite + React Three Fiber + GSAP ScrollTrigger. One persistent WebGL canvas; scrolling drives the camera, sculpture and environment.

```bash
npm install
npm run dev      # development
npm run build    # production build
```

## Adding project screenshots
Drop images into `src/assets/projects/` named after the project id (jpg / png / webp / avif):

- `review-management.jpg`
- `iot-dashboard.jpg`
- `ai-document-chat.jpg`
- `customer-management.jpg`

Until a file exists, the card shows an empty preview slot. Aspect ratio is 16:10.
Edit copy, links and projects in `src/data/content.js`.

## 3D notes
- The sculpture is generated in code (`src/scenes/ribbonGeometry.js`) — no GLB needed, no asset paths to break.
- Chrome reflections come from a Lightformer-based environment (`src/scenes/Lighting.jsx`), rendered once.
- Phones get lower geometry, no reflective floor, no shadows, no particles. `prefers-reduced-motion` disables scrubbing and the intro.

## Theme
Dark / light toggle lives in the nav (saved in localStorage). CSS colours are variables in `src/styles/global.css`; the 3D scene eases between palettes in `src/scenes/ThemeSync.jsx` (`src/state/theme.js` holds the colours).

## Portrait
`src/assets/khushal.webp` (cropped, 1000px, transparent). Swap the file to change the photo.
