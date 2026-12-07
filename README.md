# CORAL ALEMBIC — React + Vite

A responsive underwater adventure with four distinct mini-games.

## Technology
React 18, Vite 6, JavaScript ES modules, CSS, LocalStorage progression, Web Audio API sound effects, pause-aware timing, difficulty score multipliers and run history.

## Worlds
1. Coral Beginnings — grid exploration, pearl collection and exit discovery.
2. The Hidden Reef — tile-rotation energy network puzzle.
3. Abyssal Challenge — lane-navigation arcade challenge with hazards and energy.
4. The Alembic Chamber — four-element sequence puzzle.

Each world uses its own state and rules. Completing a world unlocks the next. Progress, best score and recent run history are saved locally.

## Run locally
Run npm install, then npm run dev. Use npm run build to create the production bundle and npm run preview to serve it locally.

## Controls
Exploration: arrow keys or WASD; tap adjacent tiles or use directional buttons.
Puzzle: click/tap tiles to rotate them.
Navigation: left/right arrows or on-screen controls; auto-navigation advances checkpoints.
Alchemy: select the four elements in sequence.
All worlds: pause, restart and return to menu.

## GitHub Pages
The Vite build uses a relative base path. Publish the generated dist directory using GitHub Pages or another static host.

## Audio and difficulty
The sound toggle controls short synthesized sound cues using the Web Audio API. Audio is generated locally. Relaxed, Standard and Expert modes apply visible 0.8×, 1× and 1.5× base-score multipliers respectively; the timer bonus is shown in the run score. Difficulty is a scoring modifier, not a server-enforced tournament rule.

## Competitive scoring
Personal bests and the latest 20 run records are stored in browser LocalStorage. This is a local practice tracker, not a server-verified leaderboard; browser storage can be edited. No world-record or anti-cheat claims are made. Formal competition requires a fixed release hash, published rules, full-run recording and independent adjudication.

## Migration
The previous vanilla Canvas files were inspected. The v2 migration replaces the shared chapter engine with four independent React game experiences. Browser/device QA remains necessary; see TESTING.md.