# MaleoCare — Codex Full Implementation Prompt (Stages 1–3 Only)

You are continuing the EXISTING MaleoCare application created by Absolute Cinema for an FLL innovation project. This is a focused repair and refinement of the existing Next.js + TypeScript + Tailwind CSS + Motion for React / Framer Motion + Three.js project. Do not scaffold a new app or redo working functionality.

## 0. Read, inspect, and set priorities BEFORE editing

1. Read `project-spec.md`, `tech-stack.md`, and `progress.md`.
2. Read `design-review/README.md` **in full**.
3. Visually inspect the following existing review assets (do not merely read their filenames):
   - `design-review/current-homepage.png`
   - `design-review/current-camera-popup.png`
   - `design-review/approved-homepage-style.png`
   - `design-review/approved-recent-events.png`
   - `design-review/approved-predator-popup.png`
   - `design-review/approved-tracker-adult-default.png`
   - `design-review/approved-tracker-adult-active.png`
   - `design-review/approved-tracker-adult-last-seen.png`
   - `design-review/approved-tracker-chick-default.png`
   - `design-review/approved-tracker-chick-active.png`
   - `design-review/approved-tracker-chick-last-seen.png`
4. Locate the actual homepage, map, events, tracker markers, predator sightings, app state, camera popup, and route components. Identify which elements already work.
5. Compare the current implementation to the approved references. Implement **Stages 1, 2, and 3 ONLY**.

Priority when sources conflict: the instructions in THIS prompt and `design-review/README.md` take precedence for Stages 1–3. Existing project specs govern functionality not explicitly overridden. `approved-*` images describe VISUAL TARGETS; `current-*` images describe the current implementation. Example values/labels in mockups are not authoritative data. NEVER place a full reference screenshot as the website UI, or copy the guide infographic into the site. Build real React/Tailwind elements; if using approved pin PNGs as actual marker images, copy those selected pins into `public/assets/trackers/` and render them as real clickable/animated elements.

## STAGE 1 — Simplify header; make Recent Events useful

### 1A. Header
- Remove the notification bell, profile/person avatar, drop-down chevron, and their dead handlers/menus.
- Keep the MaleoCare brand and `by Absolute Cinema` at top right.
- Refine header spacing after removal. Do NOT add replacement controls with no purpose.

### 1B. Recent Events / View All
- Keep the compact three most recent events on the habitat map.
- Make `View All` a WORKING button opening a polished, scrollable, accessible drawer or modal using the approved `approved-recent-events.png` visual direction.
- Show the entire event list in descending time order; each row includes event type, short description, time, linked wildlife/site/camera, and any useful status. Provide a clear close button, Escape handling, and good keyboard/focus behavior.
- Every event row must lead to the correct object, not an arbitrary camera. On click, close the drawer and focus/open the matching tracking popup, predator sighting, nest case, or camera if actually associated.
- Fix `Camera captured Maleo — ML-002 at coastal trail`: it currently incorrectly opens CAM 04. Instead, focus/open ML-002's relevant sighting/tracker data; offer a camera link ONLY if the event has a valid explicit `sourceCameraId`. Do not automatically assume CAM 02 just because the marker looks nearby on the map.
- Use stable explicit IDs and typed associations (e.g., `eventId`, `trackerId`, `sightingId`, `siteId`, `sourceCameraId`) in the data model; avoid using display text or array indices to navigate.
- Preserve the app's existing event records and meaningful event order. Avoid invented live information.

## STAGE 2 — Map cleanup; attractive moving Maleo trackers

### 2A. Remove patrol routes
- Remove the three yellow/white/cyan dashed **patrol route** lines from the map, their labels, their legend entry, and unused route-rendering logic.
- Do NOT remove rivers, nesting zones, hatchery, camera markers, predator sightings, or the distinctive Maleo movement trails. The latter show individual bird movements and are NOT patrol routes.
- Preserve the current detailed illustrated habitat map artwork and pan/zoom behavior.

### 2B. Tracker appearance
- Replace generic bird symbols with visually distinct adult and chick Maleo marker components in the approved style.
- Adult: charcoal feathers, Maleo orange/yellow facial accents. Chick: smaller fluffy juvenile silhouette/profile. Render crisp pins at sensible dimensions and keep IDs visible (`ML-001`, `ML-002`, `ML-003`).
- Use the approved tracker marker image variants if helpful, as real independent marker assets, not by rendering the whole design review sheet.
- Support default, active (subtle green glow), and Last Seen (amber) states. The status should reflect app data, not decorative randomization.
- Remove `Replay` labels/buttons beneath the bird markers and do not introduce demo-related decorations.
- Do not rotate the entire portrait/pin 360 degrees. If direction must change, flip a directional bird illustration horizontally or use restrained orientation while keeping the circular photo/pin upright.

### 2C. Movement and tracking state
- Make actively tracked birds MOVE visibly along their own pre-defined, smooth looping paths, with unique speeds/positions and individually colored motion trails. Movement should begin automatically when the map opens. Use Motion for React or the project's existing animation approach; avoid unnecessary re-renders.
- Movement stays inside appropriate forest/habitat regions, not across open sea or impossible jumps. Loop paths close smoothly; no visible teleport at reset.
- Clicking each tracker opens a concise popover with the right ID, adult/chick classification, tracking status, last recorded timestamp, location/zone, and movement history.
- IMPORTANT: A bird marked `Last Seen` must STOP moving and remain pinned at its last recorded location until fresh sample data is explicitly provided. Do not fake live movement for stale data. If all three are active, all three can animate; otherwise animate only the active ones. Preserve current valid per-individual states and differentiate them correctly.
- This is sample-data tracking for the FLL prototype; do not claim GPS hardware is connected.

## STAGE 3 — Independent predator sightings + one-click ranger alert

### 3A. Predator sighting popups
- There are two monitor-lizard markers. Currently both incorrectly open CAM 01. Fix the click handlers so each opens its OWN independently identified predator sighting record by `sightingId`.
- Match the polished cream/forest-green layout and restrained warning red/peach accents from `design-review/approved-predator-popup.png`.
- Each popup shows: monitor lizard image/illustration, species, location, last-seen time, observation source (`sourceCameraId` if available), nearby nest site(s), risk category with human-readable explanation, and a close control.
- Do not hardcode the example CAM 01 / Nest Zone A / time from the reference to every sighting. Use the actual sighting data. A proximity observation alone is not proof of an attack.
- ONE main action only: **`Send Alert to Ranger`**. Do not show ranger names, a ranger selector, `Assign / Notify Ranger`, a second `View Sighting History` button, or a form.

### 3B. One-click alert workflow
- Pressing `Send Alert to Ranger` must IMMEDIATELY create an in-app simulated alert linked to that exact predator sighting, without opening a picker.
- Update the sighting/alert state (e.g., `Alert sent` or `Pending ranger response`), append an accurate linked record to Recent Events, and provide short visible confirmation.
- Prevent accidental duplicate alerts when clicked repeatedly; disable/change the button state once an alert is recorded. If needed, allow a separate explicit reset for presentation, but do not add confusing extra UI.
- No backend integration is required for Stages 1–3. Do NOT display a false claim that an external notification was delivered to an actual ranger.
- Both predator sightings must behave independently and should be traceable through Recent Events.

## Design cohesion / preserve working features

- Keep the approved warm ivory, forest green, soft amber/peach, rounded corners, readable typography, subtle shadows, and nature-oriented map aesthetic.
- Preserve the current high-detail habitat map asset; do not replace it with flat SVG polygons or a screenshot of a completed UI.
- Preserve compact camera preview, working camera pan, Day/Night illuminated green IR modes, `See Full Details`, all four site routes, `Back to Habitat Map`, and the Absolute Cinema splash.
- Do NOT add a left sidebar, Layers & Filters menu, fake notification/profile controls, unrelated pages, or long scrolling sections to the homepage.
- DO NOT implement Stage 4 site-detail-page visual redesign in this task.
- Do not remove existing functional assets or delete old files without verifying references. Keep `design-review/` outside `public`.
- Keep responsive desktop/mobile layout and accessible controls.

## Verification — actually test, do not just report

1. Header no longer shows bell, avatar, or dropdown; branding remains.
2. Recent Events `View All` opens/closes and scrolls; each event row navigates/focuses correctly.
3. ML-002 coastal event opens the ML-002 sighting/tracker, NOT CAM 04 or a guessed nearest camera.
4. All three patrol dashed route lines and the Patrol Route legend entry are gone; personal Maleo trails remain.
5. Adult vs chick tracker marker designs are obviously different and legible on the map.
6. Active trackers visibly move for at least 20 seconds; none spin 360 degrees or display `Replay`.
7. `Last Seen` trackers stay stationary; clicking each marker shows the correct individual.
8. Both monitor lizard markers open different sighting records and accurate metadata, never defaulting to CAM 01.
9. Predator popup shows exactly one primary alert action; no named ranger selector.
10. Pressing `Send Alert to Ranger` once updates local state, popup status, and Recent Events; pressing twice does not create duplicate events.
11. All four camera preview and `See Full Details` flows still work; camera day/night and Back to Map still work.
12. Run available TypeScript checks, lint/tests/build as appropriate; fix regressions. Test desktop and mobile. If browser tooling is available, record screenshots and visually compare to approved references. If browser testing cannot be performed, explicitly state what was not verified.

Implement Stage 1, verify it; implement Stage 2, verify it; implement Stage 3, verify it. Update `progress.md` ONLY for verified completed items. Report changed files, tests actually run, known limitations, and the local URL for review. **Then STOP and wait for my review. DO NOT start Stage 4 or Stage 5.**
