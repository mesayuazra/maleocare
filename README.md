# MaleoCare · Wildlife Field Atlas

MaleoCare is a conservation presentation app by Absolute Cinema. It demonstrates the path from wildlife observation to ranger verification and specialist protection review. It is a local sample scenario, not a connected monitoring system.

## Run locally

Use Node.js 20.9 or newer and npm. In PowerShell from this folder:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, and `npm run build` for verification. E2E uses the installed Microsoft Edge channel. To capture current desktop and mobile visual checkpoints, start the server and run `node tests/capture-visuals.mjs`.

## Walkthrough

1. First visit shows the branded circular splash for about two seconds, then opens the habitat map. The splash is remembered for the browser session; direct site links open directly.
2. Select one of the four primary camera markers for its compact on-map preview. Use the arrow buttons and Day / Night (IR) switch, then open **See Full Details**.
3. Use **Back to Habitat Map** to return to the map and its selected camera. Camera pan and lighting are held in the in-app state.
4. CAM 01 is monitoring after no egg was found; CAM 02 shows a secured buried nest at Day 34; CAM 03 awaits a specialist decision; CAM 04 follows a hatched chick and a possible predator proximity observation.
5. Pan by dragging, zoom with the controls or wheel, select Maleo markers, and use Recent Events to open a related camera case.

## Data and deployment limits

KPI records, movement tracks, case evidence, camera views, and environmental readings are deterministic illustrative sample data. Camera scenes are authored SVG illustrations with simple local motion; the night views are simulated infrared styling. No camera, sensor, AI model, GPS location, or tracker is connected. Map locations are schematic. The chick tracker is a visual concept only and is not a welfare-validated recommendation. The specialist name is example scenario content.

Do not describe sample footage, tracking, or predictions as live field evidence. Real installations, nest handling, hatchery decisions, and infrared equipment require authorised conservation specialists, permits, and welfare review. No camera credentials or exact nest coordinates are included in the public assets.

## Project files

- `src/app` contains the App Router routes, shared styles, and site pages.
- `src/data/cases.ts` contains the four presentation camera cases and recent events.
- `src/store/useAtlasStore.ts` holds map view and camera-view state across map/detail navigation.
- `public/assets` contains the local habitat, camera, night-view, and splash artwork.
- `assets/project-spec.md`, `assets/tech-stack.md`, and `assets/progress.md` are the product, architecture, and milestone records.
- `artifacts/screenshots/` contains the current splash, desktop map, and mobile map review captures.
