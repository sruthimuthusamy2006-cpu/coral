# CORAL ALEMBIC v2 — Validation status

## Implemented in source
- [x] React + Vite entry point and production build configuration.
- [x] Four separate game state models and interaction systems.
- [x] Exploration movement, obstacles, pearl collection and exit condition.
- [x] Tile rotation puzzle and target-state validation.
- [x] Arcade lane navigation, energy collection and hazard detection.
- [x] Four-element alchemy sequence.
- [x] Sequential unlocks, replay, local best score and recent run history.
- [x] Pause/resume blocks game input and pauses the global timer.
- [x] Restart remounts a fresh game state.
- [x] Web Audio sound toggle and synthesized gameplay cues.
- [x] Difficulty selector, visible score multipliers and recent run history.
- [x] Keyboard and touch-friendly controls.
- [x] Responsive layout.

## Not independently verified
- [ ] Clean npm install, npm test and npm run build (latest GitHub Actions run is in progress).
- [ ] Browser playthrough of all four completion paths.
- [ ] Physical Android/iOS touch testing.
- [ ] Accessibility and screen-reader audit.
- [ ] Background-tab timer behavior and performance profiling.

Source-level implementation is not proof of browser QA. Scores are client-side and not tamper-proof.