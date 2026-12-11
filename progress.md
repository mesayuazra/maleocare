# MaleoCare progress

**Team Absolute Cinema | FIRST LEGO League 2027 | 11 December 2026**

The latest completed milestone is **Nest Zone A**, including its localized habitat animation and CAM 01 Full Details integration. The HD-2D experiment is planned. The [product specification](assets/project-spec.md) and [technical plan](assets/tech-stack.md) describe broader goals. Earlier test reports and planning entries are available in the Git history of this file.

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
| HD-2D Nest Zone A | Planned | The existing scene uses 2D images and CSS. The optional experiment will use actual 3D geometry. |

## Architecture and assets

- Next.js App Router, React and TypeScript. The root redirects to the atlas at `/habitat`, which owns the first-session splash. `/sites/[siteId]` renders all four detail views. Dev and build scripts use Webpack.
- `src/data/` stores Zod-validated camera cases, field records and independent network KPI fixtures. Zustand holds map view, selections, tracker focus, camera lighting and pan, and simulated alerts. Query parameters and a session-storage snapshot carry map and camera state between pages. Environmental samples and timeline milestones live in the detail page.
- `src/app/globals.css` handles the atlas, marker layering and shared Zone A keyframes. `src/app/sites/[siteId]/site.css` handles detail layouts and scene framing. Motion animates trackers and transitions. CSS and Motion include reduced-motion handling.
- `public/assets/` includes the splash portrait, illustrated day/night maps, tracker variants, legacy camera/IR SVGs and the Zone A background plus three sprite poses. The atlas uses `maps/habitat-day.png`. `public/images/cameras/` contains eight WebP stills, including the retained CAM 01 pair. CAM 02–04 use their stills in the current app.

## Verification and known limits

- `npm run typecheck` passed. `npm test` passed both unit tests with a future Vite config-loader compatibility warning.
- Browser interactions, current layout, reduced motion and the production build were not rerun for this handoff. Previous Stage 4 browser reports predate the Zone A animation. The current Playwright navigation test expects CAM 01 WebP stills and needs updated assertions. Dedicated coverage for the Zone A hotspot flow is pending.
- Camera media, sensor readings, tracking and alerts are samples. CAM 01 Night (IR) is a CSS treatment of the shared illustration. Pan is a framed scene or image offset. Alerts are in memory, and the network KPIs come from separate seeded records. CAM 02 shows incubation monitoring without an interactive anomaly-to-resolution workflow.

## Next priorities

1. Review the [handoff](CODEX_HANDOFF.md) and use the current Zone A scene as the reference and fallback.
2. Establish a browser baseline for both routes into CAM 01, return-state behavior, reduced motion, and laptop and narrow-screen framing.
3. After review, test an opt-in, client-only HD-2D scene inside Zone A. Profile it on an ordinary laptop before considering further integration.

## Git checkpoints

The checkout started clean on `hd2d-zone-a-prototype` at `288142e`, shared with `habitat-animations` and tagged `maleocare-nest-a-stable`. `stage4-redesign` points to `3923928`, tagged `maleocare-stable-before-animation`. Local `main` is at `8e3068f`, one commit ahead of the local `origin/main` reference at `8b01dda`.
