# Arcade Hub

Five browser games with a cozy look, playable on desktop and phone. No account or backend needed.

| | | |
|---|---|---|
| ![Snake](cards/snake.png) | ![Neon Breakout](cards/breakout.png) | ![2048](cards/2048.png) |
| ![Block Stacker](cards/stacker.png) | ![Space Survival](cards/shooter.png) | |

## Games

- **Snake:** ghost, magnet and double-point power-ups, and walls that close in.
- **Neon Breakout:** particle bursts, multiball and a wider-paddle power-up.
- **2048:** classic and daily puzzle modes, three undos, 4×4 or 5×5 boards.
- **Block Stacker:** hold, ghost piece and combos.
- **Space Survival:** upgrades between waves and a boss every fifth wave.

## Features

- Site color themes, player name and avatar
- Per-game settings such as skins, colors and speed
- Sound effects and music generated in the browser
- Best scores saved in the browser with `localStorage`

## Built with

React, TypeScript, Tailwind CSS, HTML canvas, SVG cover art and Vite. Deployed on Vercel.

## Run it locally

```bash
npm install
npm run dev
```

`npm run build` type-checks the project and builds it into `dist/`.

## Project layout

- `src/games/`: one page per game
- `src/*.ts`: game logic, settings and score saving
- `src/Cover.tsx`: cover art
- `cards/`, `screenshots/`: images for showcasing the project
