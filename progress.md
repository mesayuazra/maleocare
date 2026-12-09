# MaleoCare — Project Progress Tracker

> **Project:** MaleoCare: Wildlife Tracking & Egg Protection Network  
> **Team:** Absolute Cinema  
> **Last update:** 7 December 2026  
> **Current phase:** V2 prototype implementation; user requested implementation from the Markdown requirements
> **Canonical requirements:** [`project-spec.md`](./project-spec.md) · **Architecture:** [`tech-stack.md`](./tech-stack.md)

## 1. Status at a glance

| Workstream | Status | Notes |
|---|---|---|
| Conservation problem and four-scenario concept | **Concept agreed** | Focus is Maleo egg protection; retain four differentiated cases |
| Product flow | **Agreed in discussion** | Splash → Big Map → Small Camera Preview → Full Site Detail → Back |
| Visual direction | **Agreed in principle** | Unified Wildlife Field Atlas; Maleo photo only on splash |
| `project-spec.md` and `tech-stack.md` | **Drafted; implementation authorized by user** | Student team review and sign-off remain pending |
| Final UI design / wireframes | **Implemented in V2 shell** | Map-first Wildlife Field Atlas, compact camera preview and dedicated site detail |
| Map, three moving Maleo trackers and predator markers | **Implemented, interaction-checked** | Playwright verified all three simulated routes visibly move during a 20-second interval; map zoom/reset and event selection pass |
| Camera preview, details and all case flows | **Implemented, browser-checked** | CAM 01–04 Day/Night, pan, separate detail routes and selected-pin return pass in browser |
| Camera Day / Night (IR) viewing | **Implemented, browser-checked** | Preview and detail use supplied matching stills; green IR is visible; Day/Night and pan state restore between routes |
| Real sensor / AI / wildlife tracking integration | **Future / unvalidated** | Not required for initial FLL browser prototype |
| Usability testing with students / expert review | **Pending** | Evidence and feedback must be recorded |

**Tracking convention:** `- [ ]` Not started · `- [x]` Done · `IN PROGRESS` in the task note when active · `BLOCKED` if an external decision/evidence is required. Only check a task when its acceptance test has passed.

**Important distinction:** Earlier generated prototypes establish design exploration, **not completion of this new V2 build**. Do not mark major implementation items done based on an older ZIP.

## 2. Milestones

| Phase | Deliverable | Exit condition | State |
|---|---|---|---|
| **M0 — Scope freeze** | Approved spec + tech decisions | Team understands 3-level navigation, four sites, **3 Maleo tracks**, tracking limits | ☐ |
| **M1 — Design system** | Responsive UI kit + splash | Branding, spacing, colours and accessibility rules consistent | In progress — implemented, needs device review |
| **M2 — Map-first shell** | Main atlas map + stats + markers | Camera markers and map interactions operate | In progress — implemented, needs interaction review |
| **M3 — Preview + detail** | Small popup + dedicated site page + camera day/night/IR view | Correct camera opens; lighting switches and stays synced; back restores map state | In progress — implemented, needs acceptance pass |
| **M4 — Egg protection cases** | Four site flows, AI observations, inspection/decision, sensor/timeline | All four FLL cases complete and repeatable | In progress — implemented, needs acceptance pass |
| **M5 — Wildlife tracking** | Three Maleo markers + distinct tracks + predator sightings | Track All / Focus works; last-seen/source clear; no invented continuous positions | In progress — implemented, needs acceptance pass |
| **M6 — Testing & polish** | Stable mobile/desktop/offline presentation | All acceptance scenarios pass; team can present without prompts | ☐ |

## 3. Task checklist (with feature IDs)

### M0 — Review and freeze the concept

- [x] **PLAN-01** — Choose Maleo egg protection as core conservation problem.
- [x] **PLAN-02** — Define four differentiated cases: no egg, hatchery, pending decision, hatched.
- [x] **PLAN-03** — Confirm navigation: Big Map → Camera Preview → Full Site Detail.
- [x] **PLAN-04** — Confirm photo only on splash; Absolute Cinema branding; entry-only sound.
- [x] **PLAN-05** — Draft all three planning Markdown documents.
- [ ] **PLAN-06** — Student team reviews `project-spec.md` and approves V2 scope.
- [ ] **PLAN-07** — Assign owners for UI, JS, species/sensor research, and testing.
- [ ] **PLAN-08** — Decide final schematic habitat terrain and generalized site labels.
- [ ] **PLAN-09** — Obtain or develop permitted media: Maleo splash, camera scenes, sound effect.
- [ ] **PLAN-10** — Review ranger decision criteria and tracker feasibility with knowledgeable conservation specialist.
- [ ] **PLAN-11** — Confirm night-view camera asset plan (colour morning/afternoon, dusk, monochrome IR) and review proposed physical IR use with conservation experts before any real deployment.

### M1 — Shared design system & splash

- [ ] **UI-01** — Define CSS colours, spacing, type scale, cards, status chips, controls.
- [ ] **UI-02** — Build compact branded masthead with **Developed by Absolute Cinema**.
- [ ] **SPLASH-01** — Splash with Maleo visual and brand text; accessible Enter CTA.
- [ ] **SPLASH-02** — Brief wing sound only after Enter; silent fallback; no sound on main pages.
- [ ] **UI-03** — Use shared components across map, popup and detail.
- [ ] **UI-04** — Mobile layout + keyboard focus + reduced-motion variant.

### M2 — Homepage habitat map & summary

- [ ] **MAP-01** — Draw attractive generalized forest, river, corridors, nest sand areas, hatchery, paths.
- [ ] **MAP-02** — Make map primary visual region (desktop ~75–80% of content).
- [ ] **MAP-03** — Add 4 main camera markers and 6 extra map-only cameras.
- [ ] **MAP-04** — Add nest zones, hatchery marker and legend/filter layers.
- [ ] **MAP-05** — Implement map pan/zoom, selected marker and map-state restoration.
- [ ] **KPI-01** — Implement computed Verified Eggs / Hatched / Incubating / Needs Review.
- [ ] **KPI-02** — Confirm counts are consistent with four cases; define optional Pending Confirmation separately.

### M3 — Popup → full detail navigation

- [ ] **CAM-01** — Camera click opens a **small** preview anchored on map.
- [ ] **CAM-02** — Preview has camera scene, correct ID, event, status, and left/right pan.
- [ ] **CAM-03** — Press See Full Details to open a dedicated camera/site page.
- [ ] **CAM-04** — Implement shared **Time View**: Auto / Morning / Afternoon / Dusk / Night; display selected time/lighting phase in compact camera popup.
- [ ] **CAM-05** — For all four main cameras, show daylight in colour and nighttime as labelled grayscale **IR NIGHT VISION**, including visible twilight transition and correct scene assets.
- [ ] **CAM-06** — Time selection and left/right camera pan persist across popup → full detail; switching modes never changes egg records, AI evidence or KPIs.
- [ ] **NAV-01** — Back to Map restores filters, zoom, position and selection.
- [ ] **SITE-01** — Full detail page uses shared design and shows relevant panels only.
- [ ] **SITE-02** — Extra map-only cameras do not create unintended full scripted scenarios.

### M4 — Four conservation workflows

- [ ] **CASE-01** — Site 01: illustrated Maleo digging activity, candidate species recognition, no egg verified, correct stats.
- [ ] **CASE-02** — Site 02: hatchery monitoring, anomaly, ranger assignment/verification, resolved alert.
- [ ] **CASE-03** — Site 03: field inspection evidence, in-situ vs hatchery review, specialist rationale and authorization check.
- [ ] **CASE-04** — Site 04: Day 0/30/60/90 history, confirmed hatch outcome, post-hatching follow-up.
- [ ] **AI-01** — Keep AI candidate species/behaviour separate from ranger egg verification.
- [ ] **SEN-01** — Render sample sensor data with timestamps and alerts; no unsupported biological threshold.
- [ ] **CASE-05** — Preserve case history and update map pins + KPIs after every action.
- [ ] **RESET-01** — Reset all cases to deterministic presentation defaults.

### M5 — Wildlife movement & predator awareness

- [ ] **TRACK-01** — Render three independent individuals: `ML-001`, `ML-002`, `ML-003`; each has its own marker, ID label, trail style and fixes.
- [ ] **TRACK-02** — Animate `ML-001` and `ML-002` only between their respective known sample fixes; `ML-003` remains stationary with **Last Seen** label and timestamp.
- [ ] **TRACK-03** — Clicking a Maleo opens **that bird's** source, timestamp, status and movement history (never another bird's data).
- [ ] **TRACK-04** — **Track All / Focus on One** works; switching focus emphasizes the selected route and restores all three without changing map zoom.
- [ ] **TRACK-05** — Distinguish telemetered fix, camera sighting, uncertain visual interpolation and stale/missing signal; do not fabricate a continuous path.
- [ ] **TRACK-06** — Tracking styles remain distinguishable by ID/text/line pattern as well as colour, including on small screens and with reduced motion.
- [ ] **TRACK-07** — Focus state and individual trails survive camera preview → full site → Back to Map; tracking updates do not change verified-egg KPIs.
- [ ] **PRED-01** — Show sample monitor-lizard sightings with source camera and time.
- [ ] **PRED-02** — Optional dotted possible route, with no claim of a uniquely tracked predator without evidence.
- [ ] **PRED-03** — Animal/chick disappearance does not automatically equal a confirmed predation event.

### M6 — Quality assurance, rehearsals and delivery

- [ ] **QA-01** — All **12** acceptance cases in `project-spec.md` pass, including multi-Maleo Track All / Focus.
- [ ] **QA-02** — Chrome/Edge desktop 1366×768 and common phone widths tested; no overlapping/overflowing UI.
- [ ] **QA-03** — Map markers, popup arrows, close, See Full Details, Back, forms and reset fully clickable.
- [ ] **QA-04** — Keyboard access, focus, accessible labels and reduced-motion mode tested.
- [ ] **QA-05** — All key visual/media assets available locally; basic FLL presentation works without internet.
- [ ] **QA-06** — No private GPS coordinates, passwords, unlicensed media or fake real-time claims in release.
- [ ] **QA-07** — Students perform a complete 4-spot walkthrough unassisted.
- [ ] **QA-08** — Collect at least two rounds of design/functional feedback and log changes.
- [ ] **QA-09** — Package final project source, README, reproducible startup steps and backup HTML view if useful.
- [ ] **QA-10** — Test CAM 01–04 at Morning, Afternoon, Dusk and Night, verify IR label/monochrome appearance, time and pan sync on desktop/mobile, and no KPI or timeline side effects.
- [ ] **QA-11** — Verify missing nighttime assets or non-IR cameras show a clear unavailable state, and `prefers-reduced-motion` remains usable.
- [ ] **QA-12** — Test `ML-001`, `ML-002`, `ML-003`: independent routes, Track All / Focus, last-seen label, stale marker stationary, focus restoration after navigation, correct sources/times and unchanged egg KPIs.

## 4. Definition of Done

A feature may be checked **Done** only when all are true:

1. Its UI is implemented and behaves as described in `project-spec.md`.
2. The relevant interaction was **actually tested** (not just visually inspected in a screenshot).
3. It works on desktop and a narrow screen, or the limitation is documented.
4. Status and counts agree with central case data; no broken navigation. Camera features must also pass daylight/dusk/night and preview-to-detail sync checks.
5. Any simulation or evidence limitation is documented for the team without cluttering the main UI.
6. Another team member can explain what the feature does during judging.

## 5. Risks, blockers and mitigations

| Risk | Impact | Mitigation / decision needed | Status |
|---|---|---|---|
| Tracking collar concept might be unsuitable for Maleo | Welfare and credibility | Do not specify neck collar as real hardware; consult specialist, use concept tracking data only | Open |
| Three overlapping trails confuse map users | Readability and mistaken identities | Distinct `ML-001`–`ML-003` labels, styles and Track All / Focus; test mobile zoom and keyboard access | Planned |
| Missing/stale telemetry mistaken for current location | Incorrect conservation action | Freeze the affected marker and show Last Seen with source/timestamp; do not extrapolate | Required |
| Camera AI may incorrectly identify Maleo or digging | False egg claims | Candidate detection separate from ranger verification; avoid unsupported accuracy percentages | Open |
| Night scene confused with actual IR hardware | Technical credibility | Dedicated simulated IR visuals, clear camera-state labels; do not claim CSS filter equals infrared capture | Open |
| IR illumination may affect wildlife or footage quality | Nest disturbance / deployment risk | Expert review of camera technology, location and illumination; no unapproved field installation | Open |
| Auto camera time uses visitor timezone | Day/night state mismatches nesting site | Resolve from camera-site timezone; offer manual view phase for walkthrough | Planned |
| Predator sightings are mistaken for proven continuous tracks | Misleading risk assessments | Label last seen, source and confidence; no invented live predator GPS | Addressed in spec |
| “Day 90” is read as universal incubation duration | Scientific inaccuracy | Clearly model as one example story, not a fixed biological timer | Addressed in spec |
| Too many features make UI confusing | Poor judge experience | Map → small preview → one site detail; progressive disclosure, 4 cases only | Addressed in spec |
| Network instability in judging room | Blank maps or missing assets | Local SVG, local illustrations, minimal dependencies; offline rehearsal | Planned |
| Hardcoded stats become inconsistent | Misleading dashboard | Derive counters from cases; test every transition | Planned |
| Exact locations of nests become public | Conservation security risk | Generalized schematic map and no sensitive GPS in source files | Required |
| Hatchery transfer advice lacks field evidence | Potential welfare harm | Require specialist review/authorization; expert validation prior to real use | Required |

## 6. Change log / decision log

| Date | Decision | Why |
|---|---|---|
| Prior discussions | Shift from generic wildlife alerts to **egg protection** | Unique Maleo conservation needs and clearer impact |
| Prior discussions | Keep 4 site stories | Judges can compare different conservation outcomes immediately |
| Prior discussions | Light, Maleo-inspired design and Absolute Cinema brand | Visually memorable, clear, consistent |
| Prior discussions | One photo of Maleo on splash only; short entry sound | Immersive opening, clean main interface |
| 6 Dec 2026 | **Map-first, narrowing flow** replaces stacked dashboard tabs | Less scroll and clearer exploration |
| 6 Dec 2026 | Add moving Maleo marker and predator last-seen observations | Wildlife Field Atlas / Monster Hunter exploration inspiration |
| 6 Dec 2026 | Choose vanilla JS and custom SVG as working tech direction | Easy VS Code development and offline FLL presentation |
| 6 Dec 2026 | Write reviewable spec, stack and tracker before coding V2 | Prevent repeated changes to scope and architecture |
| 6 Dec 2026 | Add synchronized **camera daylight, dusk and infrared night mode** | Make morning-to-night monitoring visually explorable while preserving map-first navigation |
| 6 Dec 2026 | Expand from one Maleo to **three independently tracked birds** (`ML-001`–`ML-003`) | More engaging habitat map; explicit Track All / Focus, distinct movement histories and Last Seen semantics |

### Update template (copy this section after a working session)

```md
### YYYY-MM-DD — Session update
- **Completed:** [feature IDs + evidence or test]
- **In progress:** [feature IDs]
- **Blocked:** [what and who can resolve it]
- **Changed decisions:** [what changed, update project-spec.md if relevant]
- **Next:** [up to three concrete tasks]
```

## 7. Immediate next steps

1. **Review and approve `project-spec.md`**, especially camera preview/detail hierarchy, automatic/manual day-to-night IR behaviour **and multi-Maleo Track All / Focus semantics**.
2. **Assign owners** to map illustration, frontend interactions, scenario content, and validation/rehearsal.
3. **Start M1–M2:** shared design system and the primary map, *before* building the complex case actions.

**Next milestone:** Have student teammates review the implemented flows, run the 12 acceptance scenarios on desktop and mobile, and log feedback. Team approval, owner assignment and specialist review cannot be completed by the code change itself.

### 2026-12-06 — V2 implementation session
- **Completed:** Replaced the stacked dashboard with splash → habitat map → compact camera preview → dedicated site detail. Added case-derived summary counts, map layers and pan/zoom, camera time/pan state, four case workflows, three illustrative Maleo identities, Track All / Focus, predator sighting summary, local reset and offline documentation.
- **In progress:** M1–M5 implementation is present but not marked Done because the acceptance interactions and desktop/mobile behavior still require actual testing per the Definition of Done.
- **Blocked:** Student scope approval/owner assignment, qualified conservation specialist review, student walkthrough and feedback rounds require the team.
- **Changed decisions:** User instruction authorized beginning implementation before team sign-off; the scope document remains the canonical requirement.
- **Next:** Run all 12 acceptance scenarios on desktop and mobile; fix any findings; then record student feedback and specialist review.

### 2026-12-07 — New visual asset repair and browser acceptance
- **Completed:** Replaced the habitat map base with `public/assets/maps/habitat-day.png`; all four camera records now use the eight supplied day/night stills. Preview and detail read the same site camera record. Night mode shows the supplied green IR still; preview/detail arrows pan the framed scene, and Day/Night plus pin selection restore across all four detail routes.
- **Completed:** All three labeled Maleo markers now run separate, smooth simulated replay loops over their map trails. Browser position checks observed each marker move during a 20-second interval. These are schematic replay coordinates, not live GPS.
- **Verified:** `npm run test:e2e` passed 5/5 browser tests: map image loaded, all four camera flows and both image modes, detail navigation and return state, map zoom/reset and event selection, three-marker movement, and narrow-screen preview/detail access.
- **Visual review:** Captured and inspected 1440×900 desktop and 390×844 mobile map views plus the desktop preview and CAM 03 detail. Corrected popup positioning after the first screenshot showed it clipped by the map frame.
- **Verified:** `npm run typecheck` passed. `npm run build` passed and generated `/`, `/habitat`, and `/sites/[siteId]` routes. `npm run lint` passed with one existing warning in `postcss.config.mjs`.
- **Changed decision:** The repair request requires all three trackers to move, superseding the earlier stationary `ML-003` Last Seen prototype behavior. Current movement is explicitly labeled Replay.
- **Remaining:** The 12 full project-spec acceptance cases, broader desktop/mobile visual review, reduced-motion/keyboard review, conservation specialist review, and student walkthrough are not covered by this focused repair test run.
- **Asset audit:** Legacy SVG map and camera files were retained. A repository search found no remaining source references to their former map/camera paths.

### 2026-12-07 — MaleoCare Stage 1–3 repair and acceptance
- **Stage 1 completed and verified:** Removed the header notification/profile/menu controls while retaining the MaleoCare and Absolute Cinema branding. Recent Events shows the three newest entries and opens a filterable, scrollable history with timestamps, locations, IDs, sources, and statuses. Event destinations use explicit tracker, predator, site, or camera IDs. The ML-002 coastal trail event opens ML-002’s tracking record; it does not open CAM 04.
- **Stage 2 completed and verified:** Removed patrol-route rendering and legend text while retaining each Maleo movement trail. Added the approved adult/chick marker artwork in default, active, and Last Seen states; active markers show a subtle glow at rest. ML-001 and ML-002 move continuously on independent simulated loops; ML-003 remains at its last recorded position. Tracker information shows source, observation time, location, and movement history. No Replay label or marker spin remains.
- **Stage 3 completed and verified:** Each monitor-lizard sighting opens its own record with its own location, time, source, nearby nesting site, and risk. The single ranger-alert action records a local simulated alert once, updates event history, disables duplicate submission, and states that no external message was sent.
- **Verified:** `npm run test:e2e` passed 6/6 browser tests, including four camera preview-to-detail routes with Day/Night state, direct detail navigation, recent-event site focus, tracker and predator interactions, alert history, separate active/stationary movement, and mobile camera access. `npm test` passed 2/2 tests. `npm run typecheck` passed. `npm run lint` passed with one pre-existing warning in `postcss.config.mjs`. `npm run build` passed and generated `/`, `/habitat`, and `/sites/[siteId]` routes.
- **Assets retained:** No legacy assets were deleted. Existing camera stills and map artwork remain in place.
- **Visual review:** Inspected the desktop map and predator popup against the approved reference images. The map remains the main visual focus; the modal retains the cream/green styling, unique sighting information, restrained warning accents, and single primary alert action.
- **Scope:** Stopped after Stage 3 as requested; no Stage 4 or Stage 5 work was started.

### 2026-12-08 — Stage 4 responsive refinement and camera detail redesign
- **Completed:** Reworked the shared four-camera detail view to match the approved MaleoCare composition: dominant camera scene, compact review cards, sample environmental metrics and trend, and a case-specific timeline. CAM 03 remains pending until a decision action is selected. CAM 04 now places its post-hatch timeline beside Predator Watch, with each sighting opening its existing matching observation record.
- **Completed:** Refined the homepage map layout and marker labels, including a legacy CSS display conflict that hid camera marker contents. Camera pins are now visible and clickable. Nest, camera, Maleo, and predator labels use adjacent placements and layered markers. Recent Events uses a constrained grid for icon, wrapped event copy, and its own timestamp area.
- **Verified:** `npm run test:e2e` passed 9/9 browser tests. Coverage includes all four camera previews and details, day/night scenes, camera pan, event routing/history, independent tracker movement and stationary Last Seen behavior, predator alerts, marker visibility at laptop sizes, CAM 04 side-by-side panels, and mobile map preview/detail navigation.
- **Verified:** `npm test` passed 2/2 tests; `npm run typecheck` passed; `npm run build` passed and generated the habitat and shared camera detail routes. `npm run lint` completed with no errors and one existing warning in `postcss.config.mjs`.
- **Visual review:** Captured homepage views at 1366×768, 1440×900, and 1920×1080; Recent Events at 1440×900; all four camera detail pages at 1440×900; CAM 04 two-column views at all three laptop sizes; and mobile homepage/CAM 04 views. Files are in `artifacts/screenshots/stage4/`.
- **Scope:** Stage 4 only. No Stage 5 work was started, and no assets were deleted.
