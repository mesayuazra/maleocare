# MaleoCare — Product & Design Specification

> **Edition:** Absolute Cinema / Wildlife Field Atlas — approved design direction  
> **Version:** 3.0 / 7 December 2026  
> **Owners:** FLL team **Absolute Cinema**  
> **Purpose:** Canonical product, UX, interaction, presentation-scenario and acceptance specification.  
> **Architecture:** [`tech-stack.md`](./tech-stack.md) · **Delivery checklist:** [`progress.md`](./progress.md)  
> **Visual source of truth:** the **approved reference images** in [`design-references/`](./design-references/), plus the explicit overrides in this document.

## 0. Read this first — non-negotiables

MaleoCare is a **Maleo egg-protection and wildlife-observation experience** presented as a coherent, sophisticated conservation application. The central innovation is not a generic alert dashboard: it connects **wildlife observations → egg verification → expert protection review → protected incubation → hatching/post-hatch awareness**.

**Final navigation, without exceptions:**

```text
Automatic 2-second branded splash (first visit)
           ↓
FULL-WIDTH HABITAT MAP (homepage + four KPI cards + recent events)
           ↓ click one primary camera marker
SMALL CAMERA PREVIEW (floating over the map; arrows + Day/Night)
           ↓ See Full Details
DEDICATED CAMERA / SITE DETAIL PAGE (only that case)
           ↓ Back to Habitat Map
MAP (restores selection, zoom/pan, Maleo tracks)
```

1. **No left sidebar** (Overview / Habitat Network / Alerts / Rangers / Analytics). **No layers & filters sidebar** on the right. Map layers show by default. **No old tabbed single-page dashboard** or long scrolling all-sites layout.
2. **The large habitat map is the hero and occupies most of the homepage.** Four KPI cards sit above it; **Recent Events** is an unobtrusive overlay/card on or beside the map, not a full navigation panel. A compact legend appears below or on the map.
3. **Exactly four scripted camera stories**; extra camera icons appear only as map-context cameras and do not create additional case walkthroughs.
4. **Exactly two camera lighting choices: `Day` and `Night (IR)`.** No Auto/Morning/Afternoon/Dusk selectors. Day = natural colour; Night = readable green-tinted infrared night-vision styling, as approved. Do not use plain black-and-white as the final look.
5. Camera controls = **left/right arrows inside the viewer**. Clicking the arrows visibly moves the scene's viewpoint (not a Left / Centre / Right thumbnail row or a text-only label).
6. Site-detail pages **do not show a separate large “Protection Decision” panel at the bottom left**. Decision state lives in the compact **Specialist Review** panel. The large lower section is **the case-specific timeline**.
7. **Specialist Review names only, no staff headshots.** Use example `Dr. Musyafa, M.Sc.` as the named reviewer (fictional role/example unless verified with the individual); never imply a real person's endorsement without consent.
8. Eggs should be **buried beneath sand/soil in the live camera feed**, including the hatchery and pending-review scenarios; camera must not show an exposed egg lying on top of the soil. Record confirmation comes from a qualified field inspection, not from an X-ray-like AI camera.
9. **Only the splash contains a decorative Maleo photograph.** Camera footage may depict Maleo naturally. Elsewhere use restrained vector Maleo logos/icons or tiny species thumbnails in AI cards, not oversized decorative bird portraits around the page.
10. Branding **MaleoCare / by Absolute Cinema** on the application and **ABSOLUTE CINEMA PRESENTS** in the splash. Light theme for main app; dark green splash with **circular framed Maleo**, not the full-width landscape splash design.
11. **No Enter button, Sound button, or ongoing audio.** Splash appears on its own for ~2 seconds, then fades to the map. A very short wing-like sound on splash may be attempted only where browser autoplay policy allows; it must fail silently if blocked; audio always stops at map entry. The interface must work silently.
12. Do not place words like `dummy`, `fictional case`, or `demo disclaimer` all over the primary interface. However, **never falsely represent simulated evidence as connected real hardware in public deployment**. Simulation scope, provenance and production gating belong in README, project documentation and FLL spoken explanation; public operation must use real data or honest status labels.
13. **No real nests/GPS points, real identities, telemetry feeds, camera credentials or exact sensitive nest locations** in publicly served code/assets. Map label: **`ZONE OVERVIEW · SCHEMATIC, NOT GPS`**.
14. **Three separately tracked Maleo** on map: `ML-001`, `ML-002`, `ML-003`; two active simulated movement streams, one stale `Last Seen`. Each has distinct trail/colour/ID; never merge tracks. Tracker hardware shown on the chick must be **tiny, minimally visible, at the neck** for the *visual concept only*—not a bulky chest strap, harness or oversized collar. Physical feasibility and welfare need expert evaluation.
15. **Tech stack required:** Next.js App Router + TypeScript + Tailwind CSS + Framer Motion (modern Motion for React) + Three.js / React Three Fiber. Maintain visually exact design rather than substituting a stock admin template.

## 1. Target users and product outcomes

**Primary users:** conservation specialists, authorised rangers, site operators; students/judges can explore an isolated sample-data presentation mode. **Secondary:** authorised scientists reviewing observations. **Not a public live nest locator.**

### Outcomes

- A newcomer understands the network condition **within 5 seconds** of reaching the map.
- A user locates and previews an observation with **one map click**.
- A user reaches site-specific evidence and actions with **one more click** (`See Full Details`).
- A ranger's verification is visibly **different from AI's tentative species/digging prediction**.
- A specialist can see **inspection/risk evidence**, choose in-situ protection or request/approve a hatchery transfer, and record a reason without leaving the site page.
- Verified actions update the correct case, matching map status, recent-event stream and aggregate KPIs.
- Multiple Maleo moving on the map make conservation tracking feel alive, but timestamps and uncertainty remain honest.
- All four cases can be shown in a short FLL walkthrough **without resetting the site between scenes**.

## 2. Visual design — match approved artwork

### 2.1 Visual system

**Working design name:** `Wildlife Field Atlas` — warm, inviting, premium conservation technology, not cyberpunk, gold shop, or dark control centre. The approved visual vocabulary is consistent across map, preview and detail.

| Token | Intended colour/usage | Suggested hex (adjust to reference) |
|---|---|---|
| `canvas` | warm ivory page | `#FAF8F3` |
| `surface` | white cards | `#FFFDF9` |
| `forest-950` | text, navigation, key buttons | `#133F2B` |
| `forest-700` | buttons, chips | `#286F42` |
| `sage` | secondary green, highlighted map parts | `#A7C8A1` |
| `sand` | nest areas | `#EDD4A5` |
| `amber` | pending, decisions, egg highlights | `#E8A23B` |
| `maleo-peach` | careful brand accents | `#E9B28B` |
| `river-blue` | water, some tracking paths | `#5BBCCB` |
| `alert-coral` | predator / confirmed danger | `#DE6257` |
| `ir-glow` | infrared overlay | `#82DB85` |

- Typography: refined editorial serif for **MaleoCare / page titles**, highly legible sans serif for data, labels, actions and cards. Use self-hosted/Next font loading with fallbacks.
- Soft shadow (`shadow-sm/md`), creamy border, ~14–22px corner radii, ample whitespace. Controlled green gradient buttons. All cards align on one spacing scale.
- **Consistent site identity**: `CAM 01 / Nest Zone A` must have the same name and status on marker, popup, detail and event feed. Status colour and icon never change meaning.
- Use restrained Motion animations: splash orbit, smooth map track interpolation, floating popup, camera pan, a subtle status pulse. Respect reduced-motion.
- Main app uses no decorative full-size Maleo photo. Tiny Maleo **icon** in app header is allowed.
- Prefer 1440×900 desktop composition matching image refs; responsive laptop 1366×768, tablet, narrow mobile with map-first priority.

### 2.2 Design references: strict precedence

All image references are **visual samples, not functional HTML**. If reference images conflict, follow this document's most recent decisions.

| Local image | What Codex should learn from it |
|---|---|
| `design-references/00-splash-circle.png` | dark splash, circular Maleo, tiny orbit dots, Absolute Cinema identity; **remove CTA** and let it transition automatically |
| `design-references/01-habitat-map-no-sidebar.png` | **homepage anchor**: wide map, four KPIs, recent events overlay, legend; **no left navigation, no layers/filter panel** |
| `design-references/02-camera-popup.png` | compact camera popup over map, camera pan arrows, Day/Night, AI/status summary, See Full Details; not a long modal |
| `design-references/03-cam01-day.png` and `04-cam01-night.png` | same site layout, Maleo digging, **no egg verified**, observation timeline |
| `design-references/05-cam02-day.png` and `06-cam02-night.png` | hatchery interior, **buried soil/egg**, environmental readings, incubation timeline |
| `design-references/07-cam03-day.png` and `08-cam03-night.png` | verified buried egg, ranger assessment, **pending specialist decision**, two options |
| `design-references/09-cam04-day.png` and `10-cam04-night.png` | hatched chick, last-seen predator warning, tracking and post-hatch timeline; **OVERRIDE any visible chest harness with tiny subtle neck-concept tag** |
| `design-references/11-in-situ-night-example.png` | alternate approved outcome for Site 03 after specialist decision; **no large standalone decision panel** |

**Do NOT** draw the whole reference image as a static wallpaper and overlay fake hotspots. Implement a responsive UI with independent live controls and the map built from maintainable layers. The reference map *art* may be used as a base background, with separate interactive markers/routes/status layers.

## 3. Information architecture / routes

| Route | Contents | Expected interaction |
|---|---|---|
| `/` | entry bootstrap; splash if not seen in session | auto-transition after 2s to `/habitat` |
| `/habitat` | full map, four KPIs, recent events, legend | click camera / Maleo / nest / predator / hatchery markers |
| `/sites/[siteId]` | full camera and case detail for exactly **one** primary site | camera pan; Day/Night; case actions; Back to Habitat Map |
| (optional modal route / overlay state) | camera preview anchored over map | close, pan, Day/Night, See Full Details |

No sidebar routes for Overview/Alerts/Rangers/Analytics, and no standalone hub of Camera Intelligence/Protection tabs. Alerts may be reached through **Recent Events**, notification bell or contextual case review, but never pull attention away from the map by default.

**State restoration:** `Back to Habitat Map` restores zoom, pan, selected site, camera pan, day/night mode and focused Maleo, rather than resetting everything. Direct linking to `/sites/site-03` must work without showing an unrelated home page.

## 4. Home: large habitat map with living telemetry

### 4.1 Layout

1. Slim global header: icon + **MaleoCare**, subtitle `Habitat Monitoring & Conservation Network`, `by Absolute Cinema`; optional small bell/profile visuals only if functional.
2. Intro row: `HABITAT NETWORK` and `Sulawesi Maleo Habitat` title, short one-line description.
3. **Four summary cards** (compact): `Eggs Hatched`, `Needs Confirmation / Review`, `Active Cameras`, `Protected Sites`. Counters are computed from seeded records, not arbitrary hard-coded UI numerals. Reference mockup values (e.g., 187/6/24/8) are **visual guidance only**; if using those figures, seed coherent historical network records that support them. Four foreground cases alone cannot honestly imply 187 hatches.
4. Hero map: large lush terrain with dark forest, sandy nest patches, blue rivers, lighter jungle transition, coastline, patrol corridor, small hatchery structure.
5. Small **Recent Events** card sits over the right lower portion of map (or immediately adjacent only on wide desktop); stays visible as map expands. Clicking an event selects related marker/camera.
6. Bottom/overlaid **Legend**, short and visually aligned; no separate filters card. Layers are all visible from start.

### 4.2 Map visual + functional layers

- Terrain base — **high-quality 2.5D illustrated map**, visually similar to approved Sulawesi map. Draw using asset image and SVG/vector layers; optional Three.js parallax/vegetation for depth. *Readable interactive overlays matter more than heavy WebGL.*
- Nest zones clearly outlined with sandy patches (at least A/B/C); jungle forest areas visibly distinct; hatchery and patrol paths legible; `ZONE OVERVIEW · SCHEMATIC, NOT GPS` always visible.
- **4 primary camera markers**: CAM 01 Nest Zone A; CAM 02 Hatchery Zone; CAM 03 Nest Zone C; CAM 04 Post-Hatch Corridor/Nest Zone D. Extra cameras (up to 6) are map-only network context: compact tooltip, no invented full story.
- Three individual Maleo markers/trails and individual IDs; predator last-seen pins (monitor lizards), egg/nest zones, hatchery, optional patrol route.
- Mouse wheel/trackpad zoom, drag/touch pan, keyboard camera/marker navigation; map remains within safe bounds; **Reset View** can be an unobtrusive icon.
- Pinned labels reposition to avoid overlap; selected camera glows subtly; tooltip/popover avoids clipping at map edges and remains legible on mobile.
- All marker coordinates belong to **schematic normalized map coordinates**, never actual sensitive nest GPS.

### 4.3 Multi-Maleo tracking behaviour

Seed three independently identified simulated individuals:

| ID | Demonstration state | Visual behaviour |
|---|---|---|
| `ML-001` | Active, forest → nesting area | animated along its own path and heading rotates to tangent |
| `ML-002` | Active, another habitat corridor | independently animated, distinct route/timing |
| `ML-003` | Stale / `Last Seen` near another nest | stays at last fix (not animated as if live), shows age and last-seen source |

- **All three appear automatically**; no filter side panel. A compact contextual `Track All` / choose individual interaction may appear on the map itself or in a marker popover without adding sidebar.
- Selecting a bird reveals `ID`, last update/timezone, position source (telemetry vs camera sighting), movement history, and individual highlight. Clicking `Focus on ML-001` emphasizes only that path, but does **not** delete other IDs or their data.
- Distinct lime, cyan, amber route colours **plus labels/line styles** for accessible distinction. Segment arrows show travel direction; marker rotates correctly with path, not teleporting or jittering.
- **Movement animation is a replay/interpolation of provided fixes**, not proof of uninterrupted real-time GPS. When stale, stop the marker and label `Last Seen`.
- Camera-only sightings can register an observed Maleo but **cannot become a 24/7 GPS track** without tracking evidence.

### 4.4 Predator observations and chick awareness

- Predator (e.g., monitor lizard/biawak) markers are red/coral with species confidence/source camera/timestamp.
- `Last seen 13 min ago` is an observation, not exact live positioning. Two observations can be connected by **uncertain/dotted possible movement**, not a falsely precise route.
- If a *tagged* post-hatch chick location and a recent predator observation fall within a **configurable schematic alert zone and a valid time window**, generate **`Potential predator proximity — review footage`**. Explain source evidence and uncertainty.
- Clicking alert opens relevant CAM 04 case and supporting recent events. No automatic conclusion of attack, abduction or death from signal loss alone.
- `ML-CHICK-01` can be an additional **story-specific** simulated chick track (not replacing ML-001–003); show miniature tracker in footage as only conceptual. Hide the chick from public precise-location sharing.

## 5. Camera Quick Preview (on map)

When a **primary camera pin** is clicked, open a **small floating card** (about 360–440px on desktop, bottom-sheet style on narrow phone), still showing the habitat map around it.

Display:
- Camera ID + site name + close (×).
- **Moving camera view** with subtle actual in-scene movement; not merely a still image sliding with CSS. For CAM 01, Maleo digs / shifts soil; CAM 02, camera observes a protected, **buried** egg area; CAM 03, monitored **buried** nest; CAM 04, chick walks / predator watch.
- Left and right overlay arrow controls; click adjusts `panAngle` and reveals **different parts of a wider scene**. No Left / Centre / Right thumbnail row. Clamp at boundaries; animate eased pan.
- Compact `Day | Night (IR)` toggle **only** (no Auto/Dusk).
- One or two compact AI/status rows specific to case. Show tentative classifier evidence separately from ranger verification.
- A visible `See Full Details →` primary CTA. It opens `/sites/[siteId]` and preserves pan + lighting mode.

**Night camera quality:** legible **green infrared night vision**, restrained sensor grain/noise, vignette, faint illumination halo, readable subject, same camera composition/angle, not a blank black image, normal colour scene tinted green, or thermal-red false colour. Night vision is **simulated** unless actual IR imagery exists. Night scene needs its own appropriately authored asset/footage or material shader; CSS filter alone is not sufficient.

**Animation realism:** Avoid pretending still images are literal live footage. For the presentation scenario, implement short, seamless scene loops (approved short video or layered moving SVG/Three scene) with recognizable behavioural actions. Provide silent footage; no loop reset flashes. A simple still-to-pan alone is insufficient for CAM 01 and CAM 04.

## 6. Full Site Detail — consistent layout, conditional content

All four use the **same shell** with only case-dependent cards/data, from `Back to Habitat Map` and `SITE DETAIL` heading down to the timeline. **No sidebar**. Screenshot references are the target.

### Shared shell

- Top-left **← Back to Habitat Map**.
- Title like `CAM 03 — Nest Zone C`; short meaningful site-specific subtitle; four mini status cards across top: site, camera, egg/chick progress, protection/review status.
- Dominant large camera viewer on **left ~60–65%**; on right stacked: **AI Identification → Ranger Inspection → Specialist Review → Environmental Monitoring**, with **Predator Alert** when relevant.
- Camera has working left/right, `Day/Night (IR)`, timestamp, visual detection box if event evidence permits, zoom/fullscreen/snapshot **only when implemented**. `LIVE` label in a released deployment must reflect a connected source; sample scenario media must not be misrepresented as live remote hardware.
- **Lower full-width timeline**: choose `Observation`, `Incubation`, `Protection Review`, or `Post-Hatch` based on case. Consistent one-row milestones with small status glyphs and current state. Include a small thematic icon/illustration on right if desired, not a huge photo.
- **Do not re-introduce large lower-left “Protection Decision” card.** The actual specialist choice belongs in a concise expandable review/action area within `Specialist Review` for CAM 03.
- Use **name text**, not staff photographs: `Dr. Musyafa, M.Sc.` shown as an *illustrative reviewer name, subject to permission/verification*.

### CAM 01 — Nest Zone A | Activity detected; no egg found

**Initial story:** AI identifies a likely Maleo exhibiting digging behaviour. Ranger already inspected; **no egg found**. Do not say it is in Day 1/90 of egg incubation or show a hatched chick tile. The top status reads `No Egg Found / Monitoring` (not `Active Nest`).

- Camera: Maleo digging/moving soil, daylight and IR version, arrows reveal sides of the ground scene.
- AI: candidate species `Sulawesi Maleo`, digging behaviour, classifier sample confidence **only as clearly illustrative if presented**.
- Ranger: `Inspected · No egg found` + observation timestamp/evidence.
- Specialist: concise `Continue Monitoring` recommendation; no unnecessary hatchery decision.
- Environmental: optional local conditions sensor metrics, smaller/secondary.
- Bottom: **Observation Timeline** — Activity Detected → Ranger Inspection → No Egg Found → Monitoring Continues.
- KPI: no increment to eggs verified, incubating or hatched. **Prevent false positives from inflating results.**

### CAM 02 — Hatchery Zone | Egg already protected in hatchery

**Initial story:** verified egg has been transferred by authorised staff to protected hatchery and **buried in suitable substrate** for incubation; sample status `Day 34 / 90` (illustrative timeline, not biological certainty).

- Camera daylight and IR: recognizable protected semi-natural hatchery, sensors/barrier, soil surface and subtle protected nest marker; **NO exposed egg in live camera**. Reference right-side illustration can depict a symbolic egg, but should not contradict live placement.
- AI card: `Egg verified` based on earlier ranger/specialist record, not claim a camera sees through soil. If a model score is shown, attach it to observable identification, not buried-egg presence.
- Ranger: `Transfer completed`, `Hatchery stable`.
- Specialist: `Hatchery protection confirmed`, with review name and reason; completed authorisation recorded.
- Environmental: relevant temperature, humidity, substrate condition/security watch; timestamped trend line and **injectable temperature/security anomaly**.
- Interaction: `Trigger temperature alert` → visible status/event + ranger inspection → recorded resolution; cannot move completed egg again.
- Bottom: **Incubation Timeline** — Verified → Transfer Approved → Secured → Current Day 34 → Late Incubation → Hatch (estimated).

### CAM 03 — Nest Zone C | Egg verified; specialist decision pending

**Initial story:** ranger has confirmed buried egg and submitted risk assessment; **decision pending**. This is **the primary decision-support case** and must look different from a case where in-situ protection was already approved.

- Camera Day/IR: monitored sandy mound **covering egg**, safe distance view, no egg visible on soil.
- Top: `Egg Verified`, `Pending Decision` (amber), not `Protection: In Situ` yet.
- AI panel: `Possible nesting event` + supporting observation, separate from ranger egg confirmation.
- Ranger: `Egg Confirmed` + `Risk Assessment Submitted`, details accessible without navigating to separate page (human disturbance, predator signs, site/environment conditions, patrol availability, evidence time).
- Specialist: `Dr. Musyafa, M.Sc. · Awaiting Final Decision`; compact choices **`Protect In Situ` / `Review Hatchery Transfer`**. When opened, show risk factors, rationale text field, authorization gates; allow Save Decision only after required fields; automatic recommendation is advisory, not final authority.
- Two alternative legitimate transitions: **in-situ approved** → show protected site/monitoring, or **hatchery referral/authorized transfer** → show pending/approved transfer state and later hatchery monitoring. No auto-transfer caused by AI.
- Bottom: **Protection / Review Timeline** — Activity Detected → Egg Verified → Ranger Assessment → Specialist Review → Final Decision (pending). On approval, update relevant cards and map status; log audit entry.
- Avoid a fixed `Day 2/90` countdown implying guaranteed incubation; if duration shown, label illustrative estimated timeline.

### CAM 04 — Nest Zone D / Post-Hatch Corridor | Hatched chick tracked

**Initial story:** egg hatched and hatch confirmed (`Day 90` in story), chick observed active and **hypothetical** miniature tracking device recorded for `Day 93`; monitor lizard last seen near corridor. Watch for proximity alerts; **do not equate predator sighting with confirmed attack**.

- Day/IR camera: chick walking, looks around, steps among leaves; **very small unobtrusive neck tag**, NOT a large back-mounted sensor, body harness, thick cord, tight heavy collar, oversized transmitter or visible bulky antenna. Future physical deployment **requires ornithological/welfare review**, and for such a young chick a tagging concept may be rejected altogether; tracking simulation must work without physical devices.
- AI: `Maleo chick` observation + optional `Tracker data available` source-separated.
- Ranger: `Hatch confirmed`, `Chick active` (only observational source supports this).
- Specialist: `Post-hatch monitoring active`, review name only.
- Environmental: relevant local conditions. **Predator Watch** card with last-seen source/time and click through to map marker; review of proximity evidence.
- Bottom: **Post-Hatch Timeline** — Egg Laid → Incubation → Hatched → Hatch Confirmed → Tracking Concept → Predator Watch / Follow-up. Make status honest: if predator alert not yet occurred, show pending, not confirmed.
- Map: selected chick route marker can be shown **in addition** to the three tracked adult Maleo, with independent identity/history; stale signal freezes in place.

## 7. Data, states, derivation and safeguards

### Minimum typed entities

`Site`, `Camera`, `CameraScene`, `Observation`, `SpeciesPrediction`, `DiggingEvent`, `EggCase`, `Inspection`, `RiskAssessment`, `SpecialistReview`, `ProtectionAction`, `HatcheryRecord`, `SensorReading`, `SensorAlert`, `MaleoIndividual`, `TrackingFix`, `PredatorSighting`, `EventLog`, `SimulationControl`.

Each entity requires an ID and appropriate timestamps, source (`camera` / `sensor` / `ranger` / `specialist` / `tracking-device` / `generated scenario`) and verification status. Simulation evidence cannot be indistinguishable from real telemetry in the data model.

### Example finite case statuses

```text
activity_observed
inspection_pending
no_egg_confirmed
egg_verified_review_pending
in_situ_approved
hatchery_review_requested
hatchery_transfer_approved
in_hatchery_incubating
hatching_reported
hatch_confirmed
post_hatch_monitoring
case_closed
```

**Role boundaries:** AI produces candidate detections; rangers verify field facts; specialists approve decisions; sensor readings create alerts, not automatic relocation. Every manual decision records who/when/why, with rollback by explicit admin reset for FLL.

### Derived KPI definitions

- `Eggs Hatched` = count of unique **verified hatching outcomes**, never camera detections or generic milestones.
- `Needs Confirmation / Review` = unique open pending verifications or specialist decisions, **deduplicated** by case/event; tooltip distinguishes types.
- `Active Cameras` = cameras with current connected status in real mode; in FLL sample mode, compute from available configured camera sources with consistent seed fixtures.
- `Protected Sites` = distinct sites with specialist-approved protection method currently or historically active according to clearly stated aggregation window.
- Display network-wide historical data separately from the four showcased cases if retaining large counts from reference artwork.
- `Hatch Success` cannot be inferred from 90 days passing; requires verified hatch observation.

### State/persistence

Single typed store (Zustand or equivalent) for selected site, camera pan, Day/Night mode, map pan/zoom, focused Maleo, sensor injections, case changes and UI overlays. A mock scenario data repository persists replayable local state; **Reset Story** restores deterministic initial records without deleting code or breaking routes. The app must not require internet or database for FLL operation once dependencies/assets are built and local server is running.

### Truthful evidence handling

- Maintain `source`, `confidence`, `observedAt`, `verifiedAt`, `freshness`, `lastSeen` independently.
- Do not advertise sample confidence percentages as tested model accuracy.
- Buried egg presence requires human evidence; infrared cannot see through earth.
- Tracking fixes can be interpolated *for animation only* and must freeze on telemetry timeout; do not convert visual interpolation into a reported observation.
- Predator proximity means **possible** threat; no auto-accusation/attack/death status from a missing chick.
- Animal welfare: no attachment to live chicks, no invasive/illuminating equipment, no nest disturbance without qualified permissions and welfare validation. Real deployed telemetry/IR/hatchery decisions are outside this initial FLL simulation.

## 8. Interactivity and motion rules

- Splash: dark green with circular Maleo, animated orbit/dots, ~2s; audio optional if browser permits; skip splash on subsequent same-session route navigation; never gate site with a button.
- Map: subtly flowing rivers or distant cloud shadow allowed; 3 independent bird tracks visibly moving/differing; predator pins retain time; animations do not distract from map readability.
- Popup: anchored to camera marker, scale/fade with gentle shadow; Escape/close; Day/Night toggles and left-right camera pan genuinely alter viewer.
- Camera: each primary site has an asset sequence/short seamless loop or layered 3D animation matched to its story. Pan changes camera viewport, *not* which case is being viewed.
- Full details: consistent shell, conditions drive which sections appear; mobile collapse into vertically stacked sections without duplicate data cards.
- Night IR: dark emerald/gray highlights, green glow limited to optics and overlay; scene dark enough to look like real IR, bright enough to perceive subjects.
- Reduced motion and pause controls accessible; keyboard/touch friendly hit targets, no audio outside splash.

## 9. Acceptance tests (must pass before claiming done)

| ID | Scenario | Expected outcome |
|---|---|---|
| ACC-01 | First visit `/` | Dark circular splash shows for ~2s then automatically enters full map; no Enter/audio controls |
| ACC-02 | Load habitat | No sidebar/filter panel, big map, four KPI cards, recent events, full legend, map label |
| ACC-03 | View ML-001/2/3 | Two move independently along their respective fixes; ML-003 remains `Last Seen`; ID/heading/trails distinguishable |
| ACC-04 | Select camera 01–04 marker | Correct small anchored preview, correct ID/status/site; map remains visible |
| ACC-05 | Press left/right | Scene pans to visibly different angles, smoothly and without changing case evidence |
| ACC-06 | Toggle Day ↔ Night | Day full natural colour ↔ green IR for every camera; toggle synced on popup/detail, no stats/case change |
| ACC-07 | See Full Details | Opens only selected camera's dedicated route; no all-cases mega-dashboard |
| ACC-08 | Back to Habitat | Restores map zoom, pan, selected marker, tracker focus and lighting state |
| ACC-09 | CAM 01 | Visible Maleo digging; ranger confirms no egg; no incubation progress; observation timeline correct |
| ACC-10 | CAM 02 | Camera shows buried egg site in hatchery; stable sensors; anomaly → inspection → resolution; history & event update |
| ACC-11 | CAM 03 | Buried nest, decision pending; submit inspection → specialist rationale/approval → valid in-situ or hatchery transition; map+KPIs change |
| ACC-12 | CAM 04 | Chick moves with tiny visual neck concept tag; hatching verified; predator last-seen alert and optional chick track; no false attack claim |
| ACC-13 | Night/IR at CAM02/03 | No exposed egg or see-through-earth effect; comparable camera geometry as Day |
| ACC-14 | User clicks recent event | Correct camera/animal or related alert opens, not unrelated one |
| ACC-15 | Reset sample story | Returns all four cases, three bird tracks and status aggregates to exact expected start |
| ACC-16 | 1366×768 and 390px mobile | No overlap, clipping or horizontal scroll; popup usable; map remains primary |
| ACC-17 | Keyboard + reduced-motion | Controls have labels/focus; map and preview navigable; optional animations reduced |
| ACC-18 | Data audit | All stats computed correctly; no sample data claims as real connected footage or sensitive nest locations |
| ACC-19 | Build tests | `typecheck`, lint, unit/component/E2E tests and production build pass on clean install |
| ACC-20 | FLL rehearsal | Four scripted cases explained in <6 minutes with no developer interventions; students can recover from wrong clicks |

## 10. No-go and future integrations

**Not V1 required:** actual field tracker collar, a trained species/digging AI model, PTZ motor API, public GPS service, remote sensor hardware, real ranger user database, automatic egg moving, invasive monitoring equipment or camera access without permission.

**Possible future work after validated field partners:** secure staff authentication, server-side telemetry ingestion, audited camera/API connections, true timestamps and camera capability negotiation, trained/evaluated classification models, authorised hatchery/site workflows, secure role-based access, environmental thresholds reviewed by experts, PWA/offline field reports.

**Deployment gate:** UI polish ≠ scientifically validated monitoring. Production rollout requires legally authorised wildlife work, ethical design review, specialist-approved procedures, verified technology/hardware and secure data infrastructure.

## 11. Implementation notes for Codex

1. Before coding, **open all images in `design-references/`**. Do not infer appearance from filenames alone.
2. Read **all three Markdown docs**. Follow `project-spec.md` for behaviours, `tech-stack.md` for toolchain/architecture, `progress.md` for milestones.
3. Start with **splash + large map + small preview**; get design approved before any advanced 3D polish.
4. Use the **four reference pairs** for accurate case-specific Day/IR screens, not one generic template with swapped text.
5. Prioritize observable functionality over decorative features: true scene panning, night scene, 3 trackers, case decisions, computed KPIs and reliable navigation.
6. Do not replace layouts with generic component-library defaults or add unrequested sidebars, filters, tabs, charts, or large narrative sections.
7. When visuals and texts disagree, preserve the **latest decisions** specified here: CAM03 pending review, buried eggs, tiny neck concept tracker, no decision panel, name-only specialist, no sound button, no splash Enter.
8. Record all completed tasks with test evidence in `progress.md`. A beautiful screenshot is not a functional-completion claim.
