# MaleoCare progress

**Team Absolute Cinema | FIRST LEGO League 2027 | 11 December 2026**

The latest milestone in the main application is **Nest Zone A**, including its localized habitat animation and CAM 01 Full Details integration. The isolated HD-2D environment foundation is available for Phase 1 review. The [product specification](assets/project-spec.md) and [technical plan](assets/tech-stack.md) describe broader goals. Earlier test reports and planning entries are available in the Git history of this file.

## Current implementation

| Area | Status | Evidence in the current checkout |
| --- | --- | --- |
| Habitat overview | Implemented, source-verified | The illustrated Sulawesi atlas has nest labels, a hatchery, four primary camera pins, six context pins, predator sightings and Maleo trails. Camera and label anchors share the backdrop's crop and transform. Pan, zoom and reset are wired. Recent Events has filterable history and record-specific destinations. |
| Tracking and predator sightings | Implemented as a simulation, source-verified | ML-001 and ML-002 follow independent Motion loops. ML-003 is stationary and labeled Last Seen. Popups show individual records, and each predator sighting can record one simulated ranger alert in memory. |
| Nest Zone A localized habitat | Completed, source-verified | The sandy clearing opens a dialog with a painted forest, separately animated walking and digging sprites, idle pauses and subtle CSS lighting, shadow and foliage effects. The CAM 01 hotspot opens Full Details directly. |
| CAM 01 preview and Full Details | Completed, source-verified | Both render the shared animated scene with Day/Night controls and virtual pan. The map-pin preview carries view settings into Full Details. The localized hotspot starts Full Details in centered Day mode and returns to the atlas without reopening a camera preview. |
| CAM 02–04 and detail layout | Implemented, source-verified | Day and Night use matching stills. The shared layout shows AI observations, ranger verification, specialist review, sample Environmental Monitoring readings and trends, and case-specific timelines. CAM 04 pairs its post-hatch timeline with Predator Watch. |
| CAM 03 specialist scenario | Partial | Protect In Situ and Review Hatchery update the on-page status and last timeline milestone. The decision is page-local. Durable records, rationale, authorization and KPI synchronization remain unimplemented. |
| Nest Zone C localized habitat | **Unimplemented** | Zone C appears as a map label and CAM 03 case location. Source and assets contain only the Zone A localized scene. |
| HD-2D Nest Zone A | Phase 1 implemented | The isolated environment preview at `/prototype/nest-a-3d` uses Three.js geometry for terrain, river, trees, foliage, roots, stones and leaf litter. It has a fixed camera, ambient motion and an illustrated WebGL fallback. |

## Architecture and assets

- Next.js App Router, React and TypeScript. The root redirects to the atlas at `/habitat`, which owns the first-session splash. `/sites/[siteId]` renders all four detail views. Dev and build scripts use Webpack.
- `src/data/` stores Zod-validated camera cases, field records and independent network KPI fixtures. Zustand holds map view, selections, tracker focus, camera lighting and pan, and simulated alerts. Query parameters and a session-storage snapshot carry map and camera state between pages. Environmental samples and timeline milestones live in the detail page.
- `src/app/globals.css` handles the atlas, marker layering and shared Zone A keyframes. `src/app/sites/[siteId]/site.css` handles detail layouts and scene framing. Motion animates trackers and transitions. CSS and Motion include reduced-motion handling.
- `public/assets/` includes the splash portrait, illustrated day/night maps, tracker variants, legacy camera/IR SVGs and the Zone A background plus three sprite poses. The atlas uses `maps/habitat-day.png`. `public/images/cameras/` contains eight WebP stills, including the retained CAM 01 pair. CAM 02–04 use their stills in the current app.

## Verification and known limits

- `npm run typecheck` passed. `npm test` passed both unit tests with a future Vite config-loader compatibility warning.
- Phase 1 passed the production build and lint for the new source files. Headless Edge verified the preview at 1440×900 and 390×844, canopy and river motion, stillness with reduced motion, the illustrated fallback with WebGL disabled or lost, and navigation from the original habitat map through the Zone A close-up to CAM 01 Full Details. [Desktop screenshot](artifacts/screenshots/nest-a-3d-phase-1.png)
- The full browser regression suite was outside this focused check. The existing Playwright camera navigation test still expects CAM 01 WebP stills. The prototype uses about 319,000 triangles and two 128×128 procedural textures. Integrated-GPU performance remains unmeasured.
- Camera media, sensor readings, tracking and alerts are samples. CAM 01 Night (IR) is a CSS treatment of the shared illustration. Pan is a framed scene or image offset. Alerts are in memory, and the network KPIs come from separate seeded records. CAM 02 shows incubation monitoring without an interactive anomaly-to-resolution workflow.

## Next priorities

1. Review the isolated Phase 1 preview and compare its framing, palette and habitat details with the current Zone A illustration.
2. Profile loading and frame times on an ordinary laptop with an integrated GPU. Use the results to set the geometry and texture budget.
3. After visual review, plan sprite placement, ground contact and digging pauses for Phase 2. Keep this work on the preview route while evaluating the scene.

## Git checkpoints

The checkout started clean on `hd2d-zone-a-prototype` at `288142e`, shared with `habitat-animations` and tagged `maleocare-nest-a-stable`. `stage4-redesign` points to `3923928`, tagged `maleocare-stable-before-animation`. Local `main` is at `8e3068f`, one commit ahead of the local `origin/main` reference at `8b01dda`.
