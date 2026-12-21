# MaleoCare — Progress, Milestones & Verification Log

> **Team:** Absolute Cinema · **Specification:** `project-spec.md` · **Architecture:** `tech-stack.md`  
> **Baseline:** 7 December 2026 · **Planning status:** Spec created, **new Next.js application not yet implemented**  
> **Working standard:** verify **UI + behaviour + tests** before checking a task. Old vanilla JavaScript prototypes and image mockups are *reference material*, not evidence of new code completion.

## 1. Current project status

| Workstream | State | What is actually done / not done |
|---|---|---|
| Conservation project direction | **Approved concept** | Maleo egg protection with 4 differentiated cases |
| Team branding | **Approved** | MaleoCare / Absolute Cinema; dark circular splash |
| Navigation | **Approved** | Auto splash → large map → small camera popup → separate full detail → back |
| Visual references | **Collected** | Map, splash, popup and Day/Night case screens in `design-references/` |
| Design overrides | **Recorded** | No sidebar/filter panel; buried eggs; name-only specialist; small neck tracker concept; Day/Night only |
| Frontend framework decision | **Approved** | Next.js + TypeScript + Tailwind CSS + Framer Motion (Motion) + Three.js |
| Final visual assets and footage | **Not built** | Reference PNGs exist; animation-ready camera footage, 3D/video layers are still needed |
| New Next.js source code | **Not started** | No scaffold/build/tests completed yet |
| Real AI/telemetry/sensors | **Out of V1 / unvalidated** | Needs data, hardware, legal approvals and specialist review |
| Conservation science review | **Pending** | Tracker welfare, infrared equipment, egg-care decisions and predator alarms |

**State keys:** `[x]` confirmed/planned decision completed · `[ ]` implementation pending · `IN PROGRESS` assigned and underway · `BLOCKED` external requirement. **Never check implementation tasks just because the reference image looks complete.**

## 2. Milestone roadmap & handoff gates

| Milestone | Intended result | Exit gate | Progress |
|---|---|---|---|
| **M0 — Approve blueprint** | 3 MD + approved visual samples + scope signoff | Product/content/welfare decisions logged; reference assets available | **In review** |
| **M1 — Foundation & brand** | Next scaffold, typed state, tokens, 2s circular splash | Splash automatic; app routed to map; layout responsive; tests | **In progress** |
| **M2 — World Map** | Big polished atlas, KPI cards, all markers and recent events | 1440 screenshot matches ref; no sidebar/filter; 4 cameras clickable | **In progress** |
| **M3 — Camera Preview** | Small anchored popup, motion, arrows, Day/Night IR, navigation | Works for CAM01–04; scene pan and lighting persist | **In progress** |
| **M4 — Full Case Pages** | 4 unique detail pages, scenarios and interactions | All case-specific panels/timelines correct; egg states/approval validated | **In progress** |
| **M5 — Living Wildlife** | 3 moving/last-seen adult Maleo + chick concept track + predator awareness | Independent paths, correct timestamps, proximity review alert | **In progress** |
| **M6 — Polish, testing & FLL release** | Responsive, robust offline-ready rehearsal build + documentation | All 20 acceptance tests pass; no major visual or runtime regression | **In progress** |

**Recommended Codex commit rhythm:** commit once after each passing milestone with screenshot(s), tests and changed files. If layout diverges from the references, fix it before proceeding.

## 3. M0 — Requirements and visual reference signoff

- [x] **PLAN-01** Select Maleo egg protection as the project focus.
- [x] **PLAN-02** Lock main flow: map → popup → independent site detail, no sidebar/tabs.
- [x] **PLAN-03** Establish four case narratives CAM01–CAM04.
- [x] **PLAN-04** Accept warm cream/forest green/amber visual family and Absolute Cinema branding.
- [x] **PLAN-05** Request tech stack: Next.js, TypeScript, Tailwind, Motion, Three.js.
- [x] **PLAN-06** Specify three independent adult Maleo tracks, predator last-seen and chick concept track.
- [x] **PLAN-07** Specify Day/Night (IR) only, arrow-based camera pan, splash auto 2s, buried eggs, name-only specialist.
- [x] **PLAN-08** Draft and package these three Markdown guides and reference images.
- [ ] **PLAN-09** Team formally reviews content, names and ordering of four cases + visuals.
- [ ] **PLAN-10** Verify whether `Dr. Musyafa, M.Sc.` is intended as a fictional sample display name or a real consenting reviewer; correct as needed.
- [ ] **PLAN-11** Obtain/licence/create **final source artwork**, panoramic camera scenes/loops and short sound (reference PNGs are only inspiration).
- [ ] **PLAN-12** Obtain expert welfare feedback on attaching tracking tech to a juvenile Maleo; decide whether **non-invasive camera tracking** should replace neck device in real-world concept.
- [ ] **PLAN-13** Validate Maleo egg-protection rationale, hatchery management, temperature monitoring and safe camera/IR positioning with qualified partners.

### Signoff fields

```text
Product/spec reviewed by: [team member / date]
Visual reference set approved by: [team member / date]
Scientific considerations reviewed by: [expert / date]
Hardware/neck tracker: [concept-only / expert-reviewed alternative]
M0 signed off: [yes/no + date]
```

## 4. M1 — Foundation & splash

- [x] **APP-01** Create clean Next.js App Router + TypeScript strict + Tailwind v4 compatible project, stable pinned versions and lockfile.
- [ ] **APP-02** Add Motion, Three/R3F/Drei, Zustand, Lucide, Zod; configure client-only 3D code and graceful no-WebGL fallback.
- [x] **APP-03** Set up Vitest, React Testing Library, Playwright, lint, typecheck, build scripts.
- [x] **DS-01** Create shared tokens: warm ivory, forest green, amber, river blue, coral; typography, shadows, cards, statuses and spacing.
- [x] **DS-02** Create reusable shell/header, status chips, KPI tiles, buttons, icon system and breakpoints.
- [x] **SPL-01** Circular Maleo splash referencing `00-splash-circle.png`, dark forest background, orbit animation, **ABSOLUTE CINEMA PRESENTS**.
- [x] **SPL-02** Automatic ~2s fade to `/habitat`; no Enter CTA, no sound control; silent if browser blocks optional splash sound.
- [x] **SPL-03** Only first page entry in a session gets splash; visiting direct site route does not force 2s splash again.
- [x] **APP-04** Seed typed records + Zod schema; basic Zustand store; no SSR/hydration errors.
- [ ] **DS-03** Initial mobile/a11y test and reduced motion.

**Gate M1:** Splash and app shell look like references, full TypeScript check and build pass, navigation works with/without storage.

## 5. M2 — Large map and summary

- [ ] **MAP-01** Build visually rich map terrain: river, rainforest/jungle, sandy nests, coastline, corridors and small hatchery.
- [x] **MAP-02** Match approved **no-sidebar** main page; 4 KPIs across top and **Recent Events** right-side inset.
- [x] **MAP-03** Show `ZONE OVERVIEW · SCHEMATIC, NOT GPS` and concise compact legend.
- [x] **MAP-04** Four primary CAM01–04 markers in coherent normalized schematic positions.
- [ ] **MAP-05** Add six supplementary camera markers for network context only (no 6 extra detail pages).
- [ ] **MAP-06** Add nest zones, forest labels, hatchery pin and patrol trail.
- [ ] **MAP-07** Implement zoom, drag/touch pan, marker selection, marker keyboard focus, Reset View.
- [x] **MAP-08** Recent Events card links to the correct related camera/site/animal marker.
- [x] **KPI-01** Define coherent seed network history; derive Eggs Hatched, Needs Confirmation/Review, Active Cameras, Protected Sites from entities.
- [ ] **KPI-02** Unit-test seeded total counts, case-state updates and duplicate event exclusion.
- [ ] **MAP-09** Layer map terrain and SVG markers properly; no map pin floating off terrain after resize or zoom.
- [ ] **MAP-10** Screenshot check vs `01-habitat-map-no-sidebar.png` at desktop and mobile.

**Gate M2:** Homepage is **mostly map** on desktop, no old navigation/filters, clear summary, fully clickable primary markers, good visual fidelity.

## 6. M3 — Popup, motion, day/night and details navigation

- [ ] **CAM-01** Click each primary camera pin → small correct on-map popup; Escape/× closes.
- [ ] **CAM-02** Popup shows correct camera ID, current case-specific AI/verification rows and `See Full Details`.
- [ ] **CAM-03** CAM01 digging animation visibly moves animal/soil, CAM04 chick visibly walks. CAM02/03 show a stable monitored buried-nest area with subtle living environment.
- [ ] **CAM-04** Left/right buttons shift field of view to different scene content; **no 3-view thumbnails**.
- [ ] **CAM-05** Only **Day** and **Night (IR)** switch exists; correct distinct green-IR scene assets for CAM01–04.
- [ ] **CAM-06** Night/Day toggle changes only viewing; no underlying AI, case, clock or sensor record edits.
- [ ] **CAM-07** Camera pan and lighting state preserved from popup to `/sites/[id]` and back.
- [ ] **NAV-01** Dedicated `/sites/[siteId]`, browser back and Back to Habitat Map work, preserving map zoom/pan and selected Maleo.
- [ ] **CAM-08** Viewer supports mobile touch/keyboard, correct aspect and no clipping; optional capture/fullscreen controls only if functional.
- [ ] **CAM-09** Simulated video loops are smooth, silent, locally available; missing asset fallback clearly handled.
- [ ] **QA-CAM** Playwright checks ACC-04 through ACC-08 and ACC-13 across all four cameras.

**Gate M3:** Popup and full detail truly show **different angles** and green IR night view, not a static slideshow; map remains visible behind preview.

## 7. M4 — Four camera case pages, each distinct

### CAM01 — No egg found
- [ ] **C01-01** Day/Night Maleo digging scene, not an empty forest still.
- [ ] **C01-02** AI Sulawesi Maleo + digging observation **separate** from ranger's `No egg found` verification.
- [ ] **C01-03** Top cards clearly show **No Egg Found / Monitoring**; no incubation day counter.
- [ ] **C01-04** Ranger inspected, specialist says Continue Monitoring; names only, no portraits.
- [ ] **C01-05** **Observation Timeline** exactly fits no-egg story.

### CAM02 — Egg secured in hatchery
- [ ] **C02-01** Hatchery day scene and green IR night scene contain **buried nest, no exposed egg**.
- [ ] **C02-02** Completed transfer and recorded specialist authorisation, verified egg from ranger evidence, **Day 34/90 story**.
- [ ] **C02-03** Environmental trend/readings, security and a test anomaly trigger.
- [ ] **C02-04** Anomaly → ranger inspection/follow-up → resolution; recent events/marker status update.
- [ ] **C02-05** Incubation timeline with recorded events and estimated hatch; no automatic success at Day 90.

### CAM03 — Awaiting specialist decision
- [ ] **C03-01** Buried egg zone in Day/IR; no exposed egg/through-soil vision.
- [ ] **C03-02** Ranger verified egg, risk assessment captured with evidence.
- [ ] **C03-03** `Pending Decision` header; named **Dr. Musyafa, M.Sc.** (consent/sample check) in compact Specialist Review.
- [ ] **C03-04** Review action panel supports `Protect In Situ` vs `Request Hatchery Review` with rationale + authorization.
- [ ] **C03-05** No standalone bottom Protection Decision block; **Protection Review Timeline** along bottom.
- [ ] **C03-06** Valid approval changes case/marker/KPI/timeline coherently, invalid transition blocked with useful message.

### CAM04 — Post-hatch + chick/predator
- [ ] **C04-01** Chick walking scene in both Day and IR; tracker concept **tiny at neck**, never bulky body harness.
- [ ] **C04-02** Hatch confirmed, `Day 93` scenario, only verified outcomes count toward hatch stats.
- [ ] **C04-03** Named specialist + ranger evidence; post-hatch timeline and tracking status.
- [ ] **C04-04** Monitor-lizard last seen nearby with source camera/time; alert is **possible proximity**, not confirmed attack.
- [ ] **C04-05** Linked chick map marker and optional track segment; no fabricated real-time position after stale signal.

### Shared full detail
- [ ] **CASE-01** All four use same header, cards, camera size, right panels and timeline spacing.
- [ ] **CASE-02** Only appropriate sections per case; avoid empty placeholders and irrelevant egg countdown on CAM01.
- [ ] **CASE-03** Simulation cases record persistent audit events and correctly drive all summaries.
- [ ] **CASE-04** Specialist names displayed as text only, no headshot photos.
- [ ] **CASE-05** Full-screen Day/Night, camera arrows and view mode visually checked vs **all eight reference images**.

**Gate M4:** Distinct four pages, each with its own meaningful case status, panels, and timeline; no generic text substitution.

## 8. M5 — Multiple Maleo & predator awareness

- [ ] **TRK-01** Three independent adult Maleo `ML-001` / `ML-002` / `ML-003` with different IDs, locations, paths and styles.
- [ ] **TRK-02** ML001 + ML002 move independently along timed sample fixes; facing/rotation follows direction; smooth paths and no teleport/reset at endpoints.
- [ ] **TRK-03** ML003 holds last fix with `Last Seen` timestamp and no false continuous animation.
- [ ] **TRK-04** Selecting bird pops context ID, source, last seen, freshness, movement history.
- [ ] **TRK-05** `Track All` / `Focus one` lightweight control without resurrecting layers/filter sidebar.
- [ ] **TRK-06** Individual focus, camera popup/detail, Back navigation and reset preserve/restore correct selected bird.
- [ ] **TRK-07** Red predator sightings with timestamps and sources; dot trail only for evidence-backed/explicitly tentative route.
- [ ] **TRK-08** Simulated chick track from CAM04 kept distinct from adult ML001–ML003; juvenile tracking hardware remains unvalidated concept.
- [ ] **TRK-09** Proximity warning requires time+distance assumptions, labels uncertain evidence, avoids declaring predation.
- [ ] **TRK-10** No sensitive GPS, no external tracker API, no wildlife disturbance.

**Gate M5:** Judge can see multiple birds moving on the home map with meaningful, different activity; tapping one shows correct route, and predator warning ties to CAM04 without overclaiming.

## 9. M6 — Performance, QA, accessibility and delivery

- [ ] **QA-01** All 20 `ACC-01`–`ACC-20` tests from `project-spec.md` pass with recorded evidence.
- [ ] **QA-02** Clean `npm install`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run test:e2e`, `npm run build` pass.
- [ ] **QA-03** At 1440×900 and 1366×768, no UI overlap: statistics, map, popup, Recent Events, timeline.
- [ ] **QA-04** At 390px and 360px mobile, no sideways scroll, modal clipping, unreachable action or oversized video.
- [ ] **QA-05** Correct Day/Night and left/right pan on four cameras; details route state restored.
- [ ] **QA-06** Reduced motion, keyboard Escape, visible focus, accessible labels/aria-live, contrast checks.
- [ ] **QA-07** WebGL off/unavailable fallback still shows interactive 2D map/cameras.
- [ ] **QA-08** No broken media, blank 3D canvas, audio on main app, hydration errors, or console errors.
- [ ] **QA-09** Performance test with 3 adult tracks and 1 chick; animations not overworking mobile device.
- [ ] **QA-10** No real nest coordinates, unlicensed media, or sample data mislabelled as real connected production systems.
- [ ] **QA-11** Snapshot comparison to reference set performed manually and/or Playwright screenshots; issues documented and fixed.
- [ ] **QA-12** Students complete CAM01→CAM02→CAM03→CAM04 walkthrough without confusing navigation; reset restores baseline.
- [ ] **QA-13** README describes running on Windows PowerShell/VS Code, npm versions, reset, sample sources, hardware limitation and deployment considerations.
- [ ] **QA-14** At least two user-feedback rounds logged; before/after screenshots and fixes attached.
- [ ] **QA-15** Final ZIP/source tree reproducible from lockfile and works in an offline rehearsal (local server after dependencies built).

## 10. Explicit definition of Done

A task may be checked `[x]` only if:

1. Actual code is implemented; components are functional, not a screenshot pasted as a full-page background.
2. Intended visual appearance is checked against the **specific approved reference image(s)** and override notes.
3. Corresponding behavioural test is executed and passes, with test name or screenshot evidence below.
4. UI works at desktop and phone breakpoints.
5. Map, popup, detail, KPI and status state are consistent.
6. Scientific limitations, sample-data provenance and risk are documented without flooding the public-facing interface.
7. The completed feature is reproducible after **Reset Story** where relevant.

### Test evidence entry template

```md
#### YYYY-MM-DD — [Milestone / Feature ID]
- Implemented: [paths or commit]
- Verified: [command(s), manual steps, browser dimensions]
- Visual comparison: [reference image / screenshot path]
- Outcome: PASS / FAIL / BLOCKED
- Remaining issues: [bugs, owner, priority]
- Next action: [small concrete task]
```

## 11. Risk register / blockers

| Risk | Severity | Mitigation / current state |
|---|---|---|
| **Physical micro-collar on tiny Maleo chick** might cause injury or behavioral interference | **Critical** | Treat as presentation concept only; wildlife welfare approval or replace with non-invasive observation; tiny size visually ≠ proven safety |
| Unapproved field installation / real IR illumination disturbs sensitive nesting | **Critical** | No real deployment without authorised experts and permissions |
| Public exact nest location leaks | **Critical** | Schematic coordinates, no real GPS in browser assets |
| Fake camera AI claim / inflated accuracy | High | Preserve AI sample prediction separate from ranger verification; no validated accuracy claims |
| Missing chick signal mistaken for predation | High | Source/time/confidence, last-seen semantics, possible proximity alert only |
| Codex falls back to generic dashboard or adds sidebar | High | Freeze map-first flow, specific image refs and milestone screenshot gates |
| Reference images used as static app screens | High | Require actual independent DOM/SVG/Three layers and interactive control tests |
| Three.js WebGL lag/crash on school laptops | High | Lazy load, cap pixel ratio, no-WebGL fallback, optimize texture use |
| Night mode just green colour filter on wrong daylight scene | Medium | Dedicated green IR assets/night lighting with same scene geometry |
| Eggs mistakenly shown uncovered in camera | Medium | CAM02/CAM03 must always show buried nest; AI cannot see through soil |
| No suitable camera moving footage | Medium | Animated layered 3D/2.5D source or properly sourced looping video; test before final design gate |
| Static KPI numbers disagree with the four cases | Medium | Typed historical fixtures and derived counters |
| Specialist's name used without permission | Medium | Confirm sample name or obtain consent; use role label if not approved |
| 2-second auto splash sound blocked by browser | Low | Silent fallback, no user-facing sound button and no dependence on playback |

## 12. Decision log (latest decisions override older files)

| Date | Decision | Consequence |
|---|---|---|
| 6 Dec 2026 | Map-first progressive navigation | No all-in-one old tabs; dedicated site route |
| 6 Dec 2026 | Three independently tracked adult Maleo | Individual trails, direction, last-seen |
| 6 Dec 2026 | Day/Night infrared camera view | Later refined to only 2 choices; no Auto/Dusk |
| 7 Dec 2026 | Next.js + TypeScript + Tailwind + Motion + Three.js | Replace previous vanilla JS tech plan |
| 7 Dec 2026 | Reference-based creative direction | Use approved UI images; not Codex-default generic theme |
| 7 Dec 2026 | Splash 2 seconds auto | No Enter MaleoCare, no Sound button, circular Maleo portrait |
| 7 Dec 2026 | Main map no left sidebar / right layers panel | Large map + 4 KPIs + recent events + legend |
| 7 Dec 2026 | Camera right/left control only | No Left/Center/Right thumbnails; genuine pan |
| 7 Dec 2026 | Specialist name only + no large Decision card | Review integrated into compact right panel; timelines below |
| 7 Dec 2026 | CAM01 no egg; CAM02 buried hatchery egg; CAM03 pending review; CAM04 hatched tracked chick | Four distinct case details, each Day/IR |
| 7 Dec 2026 | Tiny neck tag rather than bulky body harness for chick artwork | Concept-only, physical approval necessary |
| 7 Dec 2026 | No exposed eggs in CAM02/CAM03 camera footage | Soil surface/nest mound, ranger-confirmed evidence |

## 13. Working session notes (append below; do not overwrite)

### 2026-12-07 — Planning blueprint update
- **Completed:** product scope and approved visual directions collected; created `project-spec.md`, `tech-stack.md`, `progress.md`, and reference images for Codex.
- **New source files implemented:** none. This is a planning deliverable, not a coded website.
- **Tested:** Markdown structure and cross-references only; no browser features developed for the new Next.js app.
- **Next:** confirm final reference set; scaffold project; implement M1–M2 and compare screenshots.

### 2026-12-07 — Next.js foundation, habitat map, and case flow
- **Owner:** Codex
- **Milestone:** M1–M4 implementation slice; M1 foundation and core M2/M3/M4 navigation are in progress.
- **Files added / edited:** Next.js App Router scaffold, Tailwind v4/PostCSS, strict TypeScript, Motion, Zustand, Zod, R3F/Three dependencies, case/network fixtures, interactive habitat map, camera preview, site detail routes, responsive styles, Vitest and Playwright config, README, and local screenshots.
- **Completed task IDs with evidence:** APP-01; APP-03 test tooling setup; DS-01/DS-02; SPL-01/02/03; APP-04; MAP-02/03/04/08; KPI-01. Evidence: `npm run typecheck`, `npm run lint -- --quiet`, `npm test` (2 tests), `npm run test:e2e -- --workers=1` (3 tests, all passed), and `npm run build -- --webpack` (all routes generated).
- **Implemented but still in progress:** clickable four-site flow, camera pan and Day/Night state restoration, six map-only context cameras, three separately identified Maleo markers, four distinct case shells, CAM 03 review actions, responsive home map.
- **Visual QA:** captured `artifacts/screenshots/splash-circle.png`, `habitat-desktop-1440x900.png`, and `habitat-mobile-390x844.png`; compared at 1440×900 and 390×844 with approved references 00 and 01. The splash now uses the approved circular portrait framing. The shell, KPI row, inset events, legend, and no-sidebar composition are close. Terrain remains a flatter vector illustration than the lush approved map image; M2 visual gate remains open. Map art currently includes no sensitive coordinates.
- **Command/test results:** unit tests 2/2 passed; E2E tests 3/3 passed including all four preview/detail/back paths, direct CAM 03 route, Day/Night selection, camera pan, zoom/reset, event selection, and Escape close. Production build succeeded. A npm registry sandbox restriction required the documented package install to run with escalation.
- **Remaining work:** implement and verify actual Maleo position interpolation/focus, strengthen case decision state and audit events, complete mobile camera/detail interaction checks, compare all eight case references, improve terrain fidelity, and run the full milestone acceptance matrix.
- **Next three actions:** implement Maleo fix interpolation and focus behavior; persist case review decisions with audit events and test state changes; improve map terrain fidelity and compare all four detail references in both lighting modes.

### Template for the next session

```md
### YYYY-MM-DD — Development session
- **Owner:**
- **Milestone:**
- **Files added / edited:**
- **Completed task IDs (with test evidence):**
- **In progress:**
- **Blocked / questions for experts:**
- **Visual QA:**
- **Command/test results:**
- **Next three actions:**
```

### 2026-12-07 � Verification follow-up
- **Owner:** Codex
- **Milestone:** M1�M4 implementation slice; completion gates remain open.
- **Files edited:** dedicated site camera-state hydration, map return selection query, serialized Playwright runner.
- **Verified:** `npm run typecheck`, `npm run lint -- --quiet`, `npm test` (2/2), and `npm run build` succeeded. Serial E2E verified direct detail navigation and map zoom/reset, event selection, and Escape close (2 passing scenarios).
- **Open gate:** map preview ? detail round-trip E2E still fails: the Night (IR) button is not selected after arriving at the detail page despite `viewNight=1` in the URL. The full round-trip scenario therefore remains unverified; do not count its prior run as current evidence.
- **Visual QA:** existing screenshots remain captured. Terrain still does not match the lush approved reference closely enough; visual gate remains open.
- **Next:** fix and rerun camera lighting state restoration; verify map selection restoration on back navigation; continue remaining milestones and visual comparisons.
