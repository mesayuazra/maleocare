# MaleoCare — Technical Stack & Implementation Architecture

> **Version:** 3.0 / 7 December 2026  
> **Project:** MaleoCare / Absolute Cinema  
> **Source of truth:** [`project-spec.md`](./project-spec.md) · **Milestones:** [`progress.md`](./progress.md)  
> **Mandated framework family:** **Next.js + TypeScript + Tailwind CSS + Framer Motion + Three.js**.  
> **Goal:** deliver a highly polished, interactive, reliable browser app that **matches approved design references**, rather than a generic React dashboard.

## 1. Technology decisions (approved)

| Layer | Choice | Why / boundaries |
|---|---|---|
| Web app | **Next.js, App Router** | Route-based Map → Site Detail, deployment-ready static shell, route loading and optimized assets |
| Language | **TypeScript (`strict: true`)** | Explicit camera/site/egg/telemetry types; avoid mismatched status cards |
| UI | **React (bundled with Next.js)** | Interactive stateful reusable case components |
| Styling | **Tailwind CSS v4-compatible setup** + authored CSS variables | Precisely match approved cream/green/amber design; never use an off-the-shelf theme unchanged |
| UI animation | **Framer Motion / modern Motion for React**, npm `motion`, import from `motion/react` | Smooth splash, popup, counters, route strokes and accessible presence transitions |
| 3D/visual effects | **Three.js** + **@react-three/fiber** + **@react-three/drei** | Optional selective depth/parallax, moving foliage/bird scene layers and camera motion; not a reason to make the map hard to read |
| Client store | **Zustand** | Shared map, camera, case, tracker, selected site and restore state |
| Icons | **Lucide React** + bespoke SVG wildlife/egg/site symbols | Professional consistency; custom Maleo icon should reflect the bird, not a generic chicken |
| Validation | **Zod** | Parse case fixtures, reject invalid sensor or state updates, future API inputs |
| Camera/video | HTML5 `<video>` or R3F animated scenes, WebP/AVIF/SVG fallback | Moving scenes for four camera cases, day/IR assets, controllable horizontal pan |
| Charts | Lightweight local SVG/sparkline, optional Recharts | Small environment curves, not an entire admin analytics page |
| Data (V1) | Deterministic, typed local fixtures + browser persistence | FLL repeatability; does not require remote database, hardware or internet |
| Quality assurance | Vitest, React Testing Library, Playwright | Type, unit, behavioural E2E and visual screenshot regression |

**Important naming:** Framer Motion is the familiar product/library family, but the current official React package is **`motion`** with `import { motion } from 'motion/react'`. Choose **one** Motion implementation; don't install both `motion` and `framer-motion` unless a concrete compatibility need is documented. Official docs: <https://motion.dev/docs/react-installation>.

### Why “all out” must remain controlled

The approved map is **a beautifully illustrated 2.5D map with dynamic markers/trails**, not a low-quality generic 3D terrain or an opaque globe. The scene must look like the approved high-detail illustration. We can use WebGL to enhance only places it adds visible value (depth/parallax, clouds, camera motion), with **crisp HTML/SVG overlays for buttons, badges, labels, statuses and accessibility**. Prefer accurate visuals and correct interactions over effects that reduce readability or slow laptops.

## 2. Environment / version policy

- Use **current stable compatible package versions at installation time** and lock them (`package-lock.json`). Avoid canary/experimental unless requested. Check current framework compatibility, especially React, React Three Fiber and Drei.
- Node.js **active LTS** compatible with selected Next.js version. Record exact versions in README and `.nvmrc` after setup rather than asserting an unverified version forever.
- `create-next-app` with App Router, TypeScript, Tailwind and ESLint. Use a single package manager (**npm**) unless team has a reason to switch.
- TypeScript `strict`, typed route params, no `any` escape hatches for domain data, lint on changed files, reusable named components.
- Do not use old `tailwindcss init -p` tutorials for a v4 scaffold. Follow current Next/Tailwind instructions.

### Scaffolding commands (VS Code PowerShell or terminal)

```powershell
npx create-next-app@latest maleocare --ts --tailwind --eslint --app --src-dir --import-alias "@/*"
cd maleocare
npm install three @react-three/fiber @react-three/drei motion zustand lucide-react zod
npm install -D @types/three vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test
npx playwright install
npm run dev
```

If installing into an existing Git folder containing the three specs and references, **do not overwrite them**. Either scaffold in the current folder with a careful diff or scaffold a clean subfolder and copy docs/assets safely.

`create-next-app` installs Next/React/TS/Tailwind/ESLint defaults. Add testing `package.json` scripts (`typecheck`, `test`, `test:e2e`, `test:visual`) and check dependency compatibility; packages listed above are recommendations, not an excuse to install unused bundles.

Official sources to consult during development:
- Next.js App Router and project creation: <https://nextjs.org/docs/app> · <https://nextjs.org/docs/app/getting-started/installation>
- Tailwind + Next: <https://tailwindcss.com/docs/installation/framework-guides/nextjs>
- Motion for React: <https://motion.dev/docs/react>
- Three.js: <https://threejs.org/docs/>
- React Three Fiber: <https://r3f.docs.pmnd.rs/getting-started/introduction>
- Drei: <https://drei.docs.pmnd.rs/>
- Playwright: <https://playwright.dev/docs/intro>

## 3. Proposed project layout

```text
maleocare/
├── project-spec.md                       # Product + approved UX requirements
├── tech-stack.md                         # This file
├── progress.md                           # Milestone tracker, evidence and decisions
├── design-references/                    # Original design mockups for Codex, NOT served as UI screenshots
├── public/
│   └── assets/
│       ├── splash/                        # Circular Maleo art; short, optional wing-flap sound
│       ├── terrain/                       # Map base textures, vegetation/parallax layers, map SVG masks
│       ├── symbols/                       # Maleo, monitor lizard, nest, cameras, hatchery SVG
│       ├── camera/
│       │   ├── cam-01/{day,night-ir}/      # Maleo digging, no egg
│       │   ├── cam-02/{day,night-ir}/      # Protected hatchery with buried nest
│       │   ├── cam-03/{day,night-ir}/      # Buried egg / specialist review pending
│       │   └── cam-04/{day,night-ir}/      # Chick moving and predator awareness
│       └── models/                        # Optimized GLB/GLTF only if needed
├── src/
│   ├── app/
│   │   ├── layout.tsx                     # Fonts, metadata, root shell
│   │   ├── globals.css                    # Tailwind, tokens and base components
│   │   ├── page.tsx                       # Session-aware splash bootstrap or redirect
│   │   ├── habitat/page.tsx               # MAP-FIRST homepage
│   │   ├── sites/[siteId]/page.tsx        # One site's detail page
│   │   ├── loading.tsx                    # Light fallback; not forced second splash
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── design/                        # BrandHeader, StatCard, StatusChip, Button, Card
│   │   ├── splash/                        # SplashScreen, OrbitFrame, short effect
│   │   ├── habitat/                       # HabitatAtlas, MapControls, TerrainLayer, MapLegend
│   │   ├── markers/                       # CameraMarker, MaleoMarker, PredatorMarker, NestMarker
│   │   ├── trackers/                      # TrackingTrail, MaleoInfoPopover, FocusControl
│   │   ├── camera/                        # CameraQuickPreview, CameraViewer, PanArrows, DayNightSwitch
│   │   ├── detail/                        # SiteDetailShell, AiPanel, RangerPanel, SpecialistPanel, EnvironmentPanel
│   │   ├── timelines/                     # Observation, Incubation, ProtectionReview, PostHatch
│   │   └── events/                        # RecentEvents, PredatorAlert
│   ├── features/
│   │   ├── habitat/                       # Coordinate transforms, camera/site selection
│   │   ├── tracking/                      # Fix interpolation, staleness, heading, source distinction
│   │   ├── camera/                        # Scene assets, pan model, IR view switching
│   │   ├── conservation/                  # Egg-case finite state machine, verification and approval
│   │   ├── monitoring/                    # Sensor reading generator, threshold lookup and alerts
│   │   └── simulation/                    # Scenario clock, seeded fixtures, Reset Story
│   ├── data/
│   │   ├── seed/                           # Four camera stories + 3 tracked Maleo + historical counts
│   │   ├── schema.ts                       # Zod runtime validation
│   │   ├── types.ts                        # Typed domain entities
│   │   └── selectors.ts                    # Aggregated KPIs + statuses from case evidence
│   ├── store/
│   │   ├── useAppStore.ts                  # Zustand, client interactions and actions
│   │   ├── persistence.ts                 # Persist/restored UI safely, versioned storage
│   │   └── store.test.ts
│   ├── lib/
│   │   ├── time.ts                         # WITA `Asia/Makassar` date/time formatting
│   │   ├── math.ts                         # Curves, heading, interpolation and bounds
│   │   └── a11y.ts
│   └── styles/                             # optional CSS modules for rich terrain effects
├── tests/
│   ├── e2e/                               # 4 cases, nav, focus, day/night, camera pan
│   └── visual/                            # Reference-aligned screenshot checkpoints
├── playwright.config.ts
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md                                # Run, interactions, FLL simulation provenance, limits
```

**Rule:** avoid an enormous single page/component with thousands of lines and hidden state. Separate visuals, state and domain behaviour. Avoid premature dozens of abstractions with no use, too.

## 4. Rendering and route architecture

### Server and client boundaries

- Server Components: static page shell, metadata, loaded local seed manifest, SEO-friendly markup.
- `'use client'` boundary: interactive `HabitatAtlas`, markers, Zustand store, animated camera scenes, site detail interactivity, splash transition.
- Three.js/R3F Canvas: client-only, **loaded lazily**. Use `next/dynamic` or a safe client wrapper with SSR disabled where supported. Never try to reference `window`, WebGL context, localStorage or canvas at module-level during SSR.
- Asset `next/image` for static splash and terrain previews where appropriate; video files local and poster images as fallback.
- Next routes: `/` → `/habitat` (splash if first visit), `/sites/site-01` through `/sites/site-04`. Use link navigation/push with state preservation.

### Store slice design

```ts
type ViewMode = 'day' | 'night-ir';
type TrackingMode = 'all' | 'focus';
type EvidenceSource = 'ai-camera' | 'ranger' | 'specialist' | 'sensor' | 'tracker' | 'scenario';

type MapCameraId = 'cam-01' | 'cam-02' | 'cam-03' | 'cam-04' | `cam-extra-${number}`;

type TrackingFix = {
  id: string;
  individualId: string;
  x: number; y: number;               // schematic 0..1 coordinates, NOT public GPS
  observedAt: string;                  // ISO 8601; timezone-aware
  source: 'tag' | 'camera';
  verified: boolean;
};

type CameraViewState = {
  panByCamera: Record<string, number>;
  lightingByCamera: Record<string, ViewMode>;
};

type HabitatViewState = {
  mapPan: { x: number; y: number };
  mapZoom: number;
  selectedCameraId: MapCameraId | null;
  popupOpen: boolean;
  trackingMode: TrackingMode;
  focusedIndividualId: string | null;
};
```

- **One source of truth** for each site's case and status. Use selectors, not text hardcoded separately into every view.
- Split **presentation clock**, simulated wildlife observation timestamps, and actual current browser time. A Day/Night UI switch must not rewrite historical observations.
- `sessionStorage` for splash seen in this session, but app must work with storage blocked. App-level persistent sample state can use localStorage with schema version/migration and explicit `Reset Story`.
- Use deterministic seed IDs and times for reproducible FLL presentations; avoid time-based randomness in important states.

## 5. Map implementation plan (2.5D with optional R3F)

**Recommended hybrid renderer:**

1. **Terrain backdrop:** high-resolution (or tiled) illustrated Sulawesi-style fictional landscape (forest, river, jungle, nest patches, hatchery), exported at sufficient quality and handled with responsive crop/zoom. Use author-owned artwork; no real sensitive geolocation.
2. **SVG overlay in same viewbox**: paths and regions for nests, patrol routes, camera coordinates, predator sightings, individual Maleo track fixes; these scale with map transform exactly.
3. **HTML overlay**: labels, tappable accessible markers, popovers, KPI overlay, Recent Events, map UI.
4. **Optional Three.js Canvas layer**: soft parallax/vegetation depth/cloud shadows/lighting over terrain; pointer-events should not block click targets. Keep Three's render loop idle when static or tab hidden.
5. **Mobile fallback**: lower resolution terrain/no WebGL at all; preserve all controls, markers and cases using SVG/HTML only. If WebGL fails, map remains fully functional.

### Map coordinates and navigation

- Every marker in normalized map coordinates `(0..1, 0..1)` or an agreed local schematic world plane. Do not use geographic lat/long or marker positioning through arbitrary CSS pixels.
- Store transform matrix / camera projection once. Every click target, location marker and label shares the same transform.
- Pan and zoom with robust limits; keyboard accessible + touch gestures. Use hit areas >=44×44 CSS px. Use viewport clipping and collision-avoidance for labels/popups.
- `RecentEvents` can move to below map on small screens without being hidden.
- No `Layers & Filters` control. Everything visible by default. `Track All / Focus` may be a subtle map overlay near map title or individual marker popover.
- Three independent Maleo route animations with direction/heading and trail segments. **Trail is recorded fixes and optional visually interpolated position**, not invented telemetry.

### Track motion algorithm (conceptual)

Given fixes `{time, x, y}`, compute an animation between consecutive recorded fixes; interpolate with easing or Catmull–Rom only for visual smoothness, and show `Simulated movement between observations` in supporting docs. Orientation from tangent `atan2(dy, dx)`. New fixes update heading. Freeze and mark stale after freshness threshold; never extrapolate indefinitely.

Use Motion's SVG `pathLength` or Three R3F for mild trail animation, but keep route segments legible and individual marker IDs fixed. When no fresh fixes exist, use **Last Seen**, not a continuously-moving live dot.

## 6. Camera system — visible motion + true pan scene logic

All four camera scenes need **short, readable loop motion**: CAM01 digging, CAM02 subtle hatchery environment change, CAM03 nesting activity/quiet guarded area, CAM04 chick walking and occasionally looking around. Distinct assets for Day and Night (IR).

**Recommended scalable options:**

| Technique | Best use | Constraint |
|---|---|---|
| Local WebM/MP4 looping scenes | Most convincing pre-rendered camera simulation | To pan, footage must be wider than viewport and synchronized; provide distinct angles or a wide source |
| Three.js + R3F animated GLB/sprite layers | 3D animal movement + camera direction + parallax | Higher art and runtime cost; fallback poster/video required |
| Multi-plane illustrated scene with Motion transforms | Lightweight prototype, convincing pan in forest | Less realistic animal action; add small animated subjects/soil |

A one-image CSS `translateX` without meaningful scene change is **not** adequate for the approved UX. If running actual PTZ in future, require supported camera API and server-side credential management; browser arrows in FLL build represent **virtual pan over a wider scene**, not physical motorized CCTV.

### Camera pan and synchronization

- `panByCamera[camId]` stores azimuth / normalized view offset. Left/right adjusts by a fixed increment; clamp to allowable range.
- Scene movement smoothly updates and reveals genuinely different composition. Camera markers remain selected.
- Popup and full site detail read the same state; leaving and returning restores direction.
- No `Left View / Center View / Right View` thumbnails and no separate camera-pan navigation page.

### Day / Night only

- `lightingByCamera[camId] = 'day' | 'night-ir'`. Popup and full detail use **two-option segmented control**.
- Day: natural full-colour tropical forest/hatchery footage.
- Night IR: **realistic green-tinted infrared night vision look** with illumination falloff, restrained grain, monochrome-green palette, recognizable bird/chick/substrate and time overlay. Prefer dedicated IR scene assets; do not simply paint the colour footage green as the only distinction.
- Lighting switch changes **display mode**, not camera source verification records or sensor observations.
- All four primary cameras must have both modes. If night assets unavailable, show honest unavailable state rather than reuse a daylight clip and relabel it.
- Use `aria-pressed`/tab semantics for Day/Night; keyboard and touch operation.
- Optimize media with `preload="metadata"`, poster assets, `muted playsInline loop` for motion. Default never play sound from camera. Consider pausing feeds offscreen/when modal closes.

### Night view is not thermal detection

Infrared night vision in the UI is a presentation of camera imagery, **not thermal imaging, an X-ray, or proof that an egg beneath soil is visible**. Do not render an exposed egg in CAM02 or CAM03. Future physical infrared illumination and sensor placement require qualified wildlife approval.

## 7. Four site fixtures and conservation engine

Use `src/data/seed` modules with stable unique IDs, typed events and independent scenario sequences:

| ID | Page status | Interactive focus |
|---|---|---|
| `site-01` / CAM01 | `no_egg_confirmed` | AI digging observation vs ranger's negative egg verification; observation timeline |
| `site-02` / CAM02 | `in_hatchery_incubating` | environmental sensor anomaly -> ranger dispatch/review -> resolve; buried nest in hatchery |
| `site-03` / CAM03 | `egg_verified_review_pending` | inspection evidence + risk assessment -> specialist selects in-situ or hatchery review, logs reasons |
| `site-04` / CAM04 | `post_hatch_monitoring` | hatched chick conceptual micro-neck tracker, predator last-seen alert, post-hatch timeline |

### Sample case transition (finite-state rules)

```text
camera candidate event
    -> ranger inspection pending
        -> no egg: continue monitoring
        -> egg verified: specialist review pending
            -> in-situ approved: protected on-site monitoring
            -> hatchery review: authorization pending
                -> authorized transfer: protected hatchery monitoring
                    -> later verified hatch: post-hatch monitoring
```

- Guard irreversible transitions (e.g. approved hatchery transfer must have specialist authorization, inspection and rationale). An AI confidence number is **not** a relocation instruction.
- Generate timestamps/source actor/event logs with each case action.
- Derive `Stats`, `StatusChip`, marker status, `RecentEvents` and timeline from **case state selectors** so UI stays synchronized.
- Simulated sensor thresholds only after species-specific expert validation; for now label anomaly as an example event with documented fixture rules in README, not a biological fact.

### Example schema fragments

```ts
type EggPresence = 'not-verified' | 'confirmed' | 'not-found';
type ProtectionMethod = 'in-situ' | 'hatchery' | null;
type SpecialistDecision = {
  id: string;
  reviewerDisplayName: string;
  choice: 'protect-in-situ' | 'request-hatchery-review';
  rationale: string;
  authorized: boolean;
  reviewedAt: string;
};
type AnimalTrackingStatus = 'active' | 'last-seen' | 'offline';
```

Use Zod schemas around fixtures and external data boundaries; typed transforms for transitions, never mutate data inside presentation components.

## 8. Production honesty, wildlife safeguards and data safety

- **Visual tag ≠ approved attachment.** The small neck tracker on a juvenile is only a **conceptual artwork request**. Do not infer that shrinking it makes it safe; get species-specific veterinary/ornithological review and legal permission before any real field attachment. A non-invasive camera-based re-identification or adult-only tracking may be preferable.
- **Maleo chick movement:** independent after hatching does not imply exact constant location or immediate danger; lost signal ≠ predation. Predator proximity is a review alert based on last sightings and fresh evidence.
- **Eggs:** buried naturally in sand/soil; no through-earth AI imagery or automatic moving by robots.
- **Sensitive maps:** never embed actual nest GPS in client HTML, images, source maps, example JSON or browser logs.
- **Auth for real use:** server-side role enforcement (ranger/specialist/admin), secure sessions, signed media access and audit trails; never trust client-only role toggles in a real conservation system.
- **Public release:** do not show simulated “LIVE” as real deployment. FLL presentation may use sample views, with provenance clearly documented outside main UI; production build must connect valid real sources or show truthful disconnected/sample status.
- **Asset rights:** include source/license note and use author-owned/permissioned images, footage, sound and GLBs. Keep original AI-generated design images as reference artifacts, not as a substitute for working components.

## 9. Performance, accessibility, QA and build quality

### Target quality thresholds

- First usable interaction on a typical laptop in a few seconds; avoid unnecessarily blocking JS on huge Three bundles.
- Desktop design at 1440×900 and 1366×768; 768px tablet; 390px and 360px phones. No horizontal overflow.
- Map zoom/pan and a few moving markers should feel fluid; aim for 60fps desktop, gracefully lower frame budget on mobile.
- Use `prefers-reduced-motion`, focus visible, Escape to close preview, live region for alerts, proper button names, contrast ratio checks, and keyboard-operable map markers.
- Focus/label source marker and remember last camera pan and lighting state after route navigation.
- HTML/screen reader fallback for map information; large visual canvas must not be the only way to reach CAM01–04.

### Testing commands

```powershell
npm run dev
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
```

Add the scripts while scaffolding. Vitest: case transitions/KPI derivation, staleness, tracking interpolation, Day/Night mode state. React Testing Library: popup arrows, toggle, specialist form validation, case-dependent cards. Playwright: all 20 ACC scenarios, desktop + mobile, screenshot comparison to references, route restore, reset, no console errors. Do not mark pass by inspection alone.

### 3D/WebGL resilience

- Lazy load WebGL client side only, avoid layout shifts, set renderer pixel ratio cap / resource cleanup.
- Stop loops when hidden; dispose textures/materials when component unmounts; do not render at full fidelity behind invisible tabs.
- Maintain 2D terrain/marker fallback with **equivalent clickable interactions** when WebGL unavailable. Three.js should enrich visuals, never become a single point of failure.

## 10. Suggested build sequence (must follow progress.md)

**M0** approve specs + assets; **M1** app shell / design tokens / splash; **M2** exact map layout; **M3** popup / Day-Night / pan; **M4** full case pages; **M5** 3 adult Maleo routes + chick/predator alert; **M6** QA + optimization + rehearsal.

**Visual review gates:**
- After M2: compare rendered homepage screenshot against `01-habitat-map-no-sidebar.png` before adding complex three-dimensional effects.
- After M3: compare popup and both lighting modes; verify no sidebar and no view thumbnails.
- After M4: compare each of **eight approved case Day/Night screens** (and alternate in-situ outcome) against specific references, with explicit overrides.
- After M5: verify actual three-marker movement/trails and predator observation alert, not just pictures of lines.
- After M6: run full tests, build and mobile screenshots; keep a clearly tested **Reset Story** entry for the FLL walkthrough.

**Codex stop condition:** a milestone is not done unless **visual fidelity + functional tests + responsive layout + progress.md evidence** are all satisfied. Update existing code rather than deleting app structure or simplifying away agreed features.
