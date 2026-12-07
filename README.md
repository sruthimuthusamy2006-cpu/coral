# CORAL ALEMBIC
**A responsive 2D underwater adventure — v1.0.0**

Coral Alembic is a browser-based platform adventure built with HTML5 Canvas, CSS and vanilla JavaScript. It is designed to work on laptop and mobile browsers without a separate game-engine installation.

## Play
Open [https://sruthimuthusamy2006-cpu.github.io/coral/](https://sruthimuthusamy2006-cpu/coral/) after enabling GitHub Pages for the repository (Settings → Pages → Deploy from branch → main → /(root)). You can also download the repository and open `index.html`, or serve it locally with a static web server.

## Controls
- **Move:** A/D or Left/Right arrow keys
- **Jump:** Space, W or Up arrow
- **Interact:** E or Enter
- **Pause:** Escape
- **Mobile:** Use the on-screen left/right, jump and interact buttons. Landscape orientation is recommended.

## Objective
Explore four chapters, collect the required luminous pearls, activate every ancient switch and reach the gate. Pearls award 150 points, switches award 100 points, hazards and falls apply small score penalties, and completing a chapter awards a time bonus. Chapters unlock in sequence. Progress and best score are stored locally in the browser.

## Chapters
1. Coral Beginnings — learn movement and interaction.
2. The Hidden Reef — navigate hazards and a switch.
3. Abyssal Challenge — activate two switches and collect five pearls.
4. The Alembic Chamber — complete the final multi-objective challenge.

## Project structure
- `index.html` — accessible page structure and game canvas
- `styles.css` — responsive visual design and touch controls
- `game.js` — rendering, physics, levels, scoring, progression and local saves

## Run locally
No build step or package installation is required. For a local server, run `python -m http.server 8000` from this folder and visit `http://localhost:8000`.

## Competitive mode and integrity
The game tracks an elapsed in-game timer, score, unlocked chapters and a local best score. Local browser storage is convenient for personal play but is not tamper-proof, independently audited or suitable as official record evidence. A verified competition should publish a fixed release/hash, rules, hardware/browser requirements, and an independent recording and adjudication process. No world-record status is claimed.

## Compatibility
Uses modern browsers with HTML5 Canvas, Pointer Events and localStorage. An internet connection is only needed to load the optional Google Fonts; system sans-serif fallbacks are provided. Mobile landscape gives the best play area.

## Version
1.0.0 — initial complete four-chapter playable release.