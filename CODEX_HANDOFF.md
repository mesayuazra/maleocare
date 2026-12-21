# MaleoCare Codex handoff

MaleoCare is Team Absolute Cinema's FIRST LEGO League 2027 browser prototype for Maleo habitat monitoring and egg protection. Its illustrated field atlas connects simulated wildlife and camera observations to four conservation cases. Nest Zone A is the latest completed milestone and the subject of the next experiment. [Progress and verification](progress.md)

## Source map

| Path | Responsibility |
| --- | --- |
| `src/app/page.tsx`, `src/app/layout.tsx` | Root redirect, metadata and global styles. |
| `src/app/habitat/page.tsx` | Session splash, atlas, artwork-aligned map markers, camera preview and Zone A entry. |
| `src/components/habitat/NestZoneALocalized.tsx`, `NestAScene.tsx` | Accessible close-up dialog and shared 2D scene. The artwork, character poses and CSS effects are layered independently. |
| `src/app/sites/[siteId]/page.tsx`, `site.css` | Shared detail layout, review cards, sample environmental metrics, case timelines and CAM 04 Predator Watch. |
| `src/data/cases.ts`, `field-records.ts`, `network.ts` | Camera fixtures, wildlife and event records, and separate seeded network KPIs. |
| `src/store/useAtlasStore.ts` | Zustand state for view settings, map and record selection, tracker focus and local alert history. |
| `src/app/globals.css`, `public/assets/`, `public/images/cameras/` | Responsive atlas styles, Zone A keyframes, local artwork and camera stills. |

The CAM 01 map pin opens an animated preview. Its Full Details link carries Day/Night and pan in query parameters and saves a map snapshot in session storage. The Zone A clearing opens a close-up with a direct CAM 01 hotspot that opens Full Details in centered Day mode. Both camera views reuse `NestAScene`. The pin flow returns to the selected camera and map view, while the close-up flow returns to the map without reopening the preview.

CAM 02–04 use Day/Night stills and the same camera controls. CAM 03 presents a page-local specialist choice. **Nest Zone C has no localized habitat implementation.** CAM 04 Predator Watch opens the same individual sighting records as the atlas. Recent Events combines seeded records and simulated in-memory alerts. AI observation and ranger verification are separate in the UI. Camera media, tracking, environmental readings and alerts are simulations. The app has no live services or durable decision log.

## Design and behavior to preserve

- Keep the map-first flow, illustrated Sulawesi terrain, cream and forest-green interface, restrained status accents, adjacent marker labels and compact previews.
- Preserve the current 2D Zone A close-up, both routes into CAM 01 Full Details, Day/Night, virtual pan and map return behavior. Keep navigation accessible by keyboard and honor reduced motion.
- Keep case records, sample labels, timelines, tracker identities, the stationary Last Seen marker and sighting-specific popups. The experiment is scoped to the Zone A close-up. The main atlas design, Zone C and CAM 02–04 are outside its scope.

## Planned Nest Zone A HD-2D experiment

Use a fixed, slightly elevated camera over a small real 3D clearing. Model the sand, riverbed and banks as low-poly meshes. Place trunks and sparse foliage at distinct depths, using original hand-painted, semi-realistic tropical forest textures. Anchor the transparent 2D Maleo poses at ground level and alternate digging with natural pauses. Use morning light, soft contact shadows, gentle foliage motion and a slow water material on the river mesh. Foreground occlusion and small camera shifts should reveal depth and parallax. Use Octopath Traveler as a reference for the mixed-media approach while retaining MaleoCare's conservation identity and avoiding exaggerated effects.

Start with the installed Three.js 0.181 and React Three Fiber 9 under Next.js 16.5 and React 19.3. Three, Fiber and Drei are installed and the app currently has no imports from them. Use `next/dynamic` with `ssr: false` inside a Client Component and mount the canvas only when the user enters the optional experiment. Keep the current 2D scene as the default, loading view and fallback. Keep the back and camera actions in HTML. Start with primitives and local textures. Measure bundle and asset weight before introducing further dependencies or large models. The installed App Router guide is at `node_modules/next/dist/docs/app/guides/lazy-loading.md`.

| Risk | Prototype check |
| --- | --- |
| Browser-only code and eager chunks | Confirm the atlas renders without WebGL and the experiment chunk loads only on entry. |
| GPU load, WebGL availability and context loss | Check fallback behavior. Cap pixel ratio, minimize draw calls, use inexpensive shadows, pause animation when hidden or reduced motion is requested, and release resources on close. Measure frame time and loading on an ordinary laptop. |
| Sprite alpha, ground contact and texture memory | Check foliage occlusion and sprite edges. Anchor each pose at the feet. Measure texture upload costs. The four Zone A PNGs total about 5.8 MB on disk, and Next image optimization is disabled. |
| Responsive framing and input | Check clipping and legibility across laptop and narrow widths. Exercise keyboard, camera hotspot, back and reduced-motion behavior. |
| Camera regressions and stale coverage | Verify both entry and return paths, including lighting and pan. The current Playwright CAM 01 still-image assertions predate the animation. |

The prototype succeeds when real geometry creates visible depth, motion remains subtle, and the optional scene opens and closes cleanly on ordinary laptop browsers while the existing atlas and camera flows still work. Implementation starts after handoff review.
