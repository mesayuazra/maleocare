# CODEX: Repair existing MaleoCare using NEW maps and camera media together

You are editing the EXISTING Next.js App Router + TypeScript + Tailwind + Motion + Three.js MaleoCare project. Do not scaffold another app, remove working functionality, or replace the UI with a static screenshot.

## Files now in this project
- `public/assets/maps/habitat-day.png`
- `public/assets/maps/habitat-night.png`
- Eight stills: `public/images/cameras/cam01-day.webp` through `cam04-night.webp`
- `camera-manifest.json` with the exact source paths and scenarios
- Previously approved `project-spec.md`, `tech-stack.md`, `progress.md`, and design-references/ (if present)

Read all of these references and inspect the current source code FIRST. Audit existing asset paths. Do not delete old assets before verifying that they are unused.

## Priority 1 — New visual map must actually appear
- Replace the CURRENT flat SVG / flat-colored region background with `/assets/maps/habitat-day.png` as the visible base of the main map.
- Preserve the approved map-first, full-width homepage: header, 4 compact stats, detailed map, recent events, legend; NO left navigation/sidebar and NO Layers & Filters sidebar.
- Build interactive labels, camera points, four site markers, three moving Maleo trackers, trails, hatchery, predator last-seen icons, and popup as real DOM/SVG/React overlays above the image; never bake them into a screenshot.
- Use a stable relative coordinate system on the map (normalized percentages or same `viewBox`), correct clipping, zoom/pan behavior, and reasonable mobile layout. Map image and markers must transform together if zoomed or panned.
- The provided night map is optional for a map-wide night mode; it is a SEPARATELY generated illustration, so terrain is NOT pixel-aligned with the day map. Prefer using the daylight map with a lighting overlay to preserve geographic/marker alignment; only use the night map if matching positions are calibrated. Do not let night mode turn the map black.

## Priority 2 — Restore required multi-level navigation
- The exact app flow is **Map -> click a camera -> small Camera Preview -> See Full Details -> dedicated Site Detail route -> Back to Habitat Map**.
- Popup MUST visibly contain a scene, CAM ID and zone, Day/Night selection, two pan arrows, a concise AI species/behavior summary, egg status, a CLOSE control, and an obvious functional `See Full Details` button.
- All four camera details must be separate routable pages; no long combined dashboard and no left sidebar. Retain map state when returning.

## Priority 3 — Replace old CCTV media and make Night (IR) visible
- The actual paths to use come from `camera-manifest.json`; do not continue using old camera images by accident.
- CAM01: Maleo digging; ranger confirmed no egg; observation timeline, continue monitoring.
- CAM02: protected hatchery; buried egg NOT exposed on surface; hatchery incubation timeline.
- CAM03: buried egg verified, pending specialist assessment/decision (in-situ vs hatchery); NOT already decided.
- CAM04: hatched chick, conceptual extremely discreet small neck tracking tag, predator last-seen alert, post-hatch follow-up.
- Both popup and full detail must derive media/status from the SAME camera data record.
- Exactly TWO modes: Day and Night (IR), each swaps to matching supplied image. IR must look visibly green/illuminated and never empty/black. Camera arrows change horizontal framing by >=3 clear camera positions with smooth Motion transitions. Do NOT draw arrows into the static picture.
- The assets are STILL IMAGES, not real footage. Simulated pan is feasible; animal motion requires additional video/animation assets. Do not misrepresent the images as real live video.
- Specialist is named `Dr. Musyafa, M.Sc.` (name only, no invented portraits).

## Priority 4 — Make Maleo trackers visibly MOVE
- Animate 3 independently labeled ML-001, ML-002, ML-003 positions on the map with Motion or an equivalent existing tool. Smooth visible movement along continuous repeatable paths at a readable speed; distinct trails and a heading indicator that follows direction. Animations must continue while the popup is opened, unless deliberately paused for accessibility.
- The paths should LOOP without sudden impossible teleports. Simulated coordinates, not live GPS. CAM04 chick tracker is conceptual; don't assume a real neck collar is wildlife-safe.
- Predator alerts should be based on last-known sightings rather than claiming continuous live tracking of an untagged predator.

## Priority 5 — Verify and show evidence
1. Run available lint/typecheck and `npm run build` where possible.
2. Run dev server. Open application IN BROWSER; don't treat compilation alone as verification.
3. Confirm new map asset visibly renders and old flat map is gone.
4. Click EACH camera and confirm popup includes See Full Details and each route works.
5. Switch EACH camera Day -> Night -> Day, and verify content is visible.
6. Pan left/right in popup AND full detail; image actually shifts.
7. Observe ALL THREE Maleo positions changing for at least 20 seconds.
8. Check desktop and mobile, browser console and broken images.
9. Capture/compare screenshots to approved references, and fix major differences.
10. Update progress.md only for TESTED functionality. Report missing features openly.

Work in focused stages and implement changes, not just a plan. Preserve the approved MaleoCare brand: warm ivory, forest green, amber, soft shadows, light UI, and Absolute Cinema branding.
