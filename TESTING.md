# CORAL ALEMBIC — TESTING REPORT
Version: 1.0.0

## Static implementation checklist
- [x] Responsive viewport and fluid 16:9 canvas.
- [x] Keyboard movement, jump, interaction and pause bindings.
- [x] Pointer-based mobile controls with press/release handling.
- [x] Four distinct level configurations.
- [x] Pearl collection and score awards.
- [x] Switch interaction and gate unlock conditions.
- [x] Hazard/fall recovery and score penalties.
- [x] Chapter completion, sequential unlock and final victory.
- [x] Timer, pause/resume, restart and chapter selection.
- [x] Local progress and best-score persistence.
- [x] Reduced-motion-independent rendering; no external game assets required.

## Manual browser verification still required
The repository integration environment can write source files but does not provide a real browser session. Therefore the following have **not** been represented as executed tests:
- [ ] Play all four chapters in desktop Chrome/Firefox/Safari.
- [ ] Verify touch controls on a physical Android and iOS device.
- [ ] Check small-screen landscape and portrait behavior.
- [ ] Verify localStorage persistence after reload and private browsing behavior.
- [ ] Measure timer behavior under background-tab throttling.
- [ ] Perform keyboard-only accessibility review and screen-reader review.
- [ ] Run performance checks on low-end mobile hardware.

## Known scope / limitations
- Sound toggle is a presentation control; this initial release does not include an audio soundtrack or sound effects.
- Visuals are procedurally drawn on Canvas rather than imported sprite sheets.
- Run history is held in the current page session; durable local best score and chapter unlocks are persisted.
- Local score data can be modified by a player and is not an anti-cheat or official leaderboard.
- A browser refresh restarts the current chapter rather than restoring the exact in-level player position.

Do not treat unchecked manual verification items as passed.