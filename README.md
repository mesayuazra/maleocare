# MaleoCare — Absolute Cinema Edition

A responsive Maleo nesting-ground protection website designed by **Absolute Cinema** for the FIRST LEGO League 2026–2027 innovation project.

## Open it

**Option A — easiest:** Open `MaleoCare-Absolute-Cinema-SingleFile.html` in Chrome, Edge, or Firefox. Everything is embedded in the file and works offline.

**Option B — edit in VS Code:** Open this folder in VS Code and start `index.html` with the Live Server extension. All files are plain HTML, CSS, and vanilla JavaScript. No npm, React, or internet connection is required.

## Website guide

1. **Opening animation:** The first screen shows the MaleoCare logo, a Maleo wildlife illustration, and **Absolute Cinema**. Click **Enter MaleoCare** to hear a brief synthesized wing-flutter sound before the main page opens. **Skip introduction** enters silently. There is no ongoing sound or sound button on the main website. Modern browser audio rules require a visitor click before sound can play.
2. **Network map:** Select one of four numbered nest-zone cameras. Six additional camera icons are displayed on the habitat map as monitoring positions.
3. **Camera 01:** Observe Maleo digging behaviour and compare an alternative bird classification. A ranger has found no egg.
4. **Camera 02:** Follow a protected egg in the hatchery. Trigger a sensor deviation, assign an inspection, and confirm the ranger's sensor check.
5. **Camera 03:** Examine inspection factors (human disturbance, predator signs, site readings and patrol availability). See how conservation guidance changes; request hatchery review or document an authorized in-situ plan. A specialist assessment note and approval checkbox are required to record a decision.
6. **Camera 04:** Replay the case at Days 0, 30, 60 and 90 and record a post-hatching habitat check.
7. **About MaleoCare (i):** Review the project identity and reset case status for another presentation.

All case changes are saved locally in browser `localStorage` and can be reset from the About panel.

## Source structure

- `index.html` — website markup and navigation
- `styles.css` — base layout and components
- `theme.css` — revised Absolute Cinema visual theme, Maleo colours and splash-screen styling
- `app.js` — four case flows, ranger/specialist controls, camera illustration states and opening sound
- `assets/habitat-map.svg` — illustrated forest, nesting ground, hatchery and waterway overview
- `assets/camera-01.svg` to `camera-04.svg` and `camera-01-other.svg` — animated camera-scene artwork
- `assets/maleo-hero.webp` — generated Maleo-themed editorial artwork used in the opening and homepage
- `MaleoCare-Absolute-Cinema-SingleFile.html` — all CSS/JS/images embedded for easy offline access

## Important before deployment

This front end is built for a conservation innovation concept presentation. Camera scenes, AI identification percentages, environmental measurements, conservation case records, and remote sensors are **simulated**, not connected to real surveillance equipment or machine learning. The illustration of a Maleo is generated artwork, not a documentary photograph. These technical notes are kept outside the visitor-facing interface as requested.

To make this a live conservation system, replace the case data with an authenticated backend, integrate tested field cameras and sensors, train and validate the AI model with qualified experts, and implement role-based privacy protection for sensitive nest-site locations. Egg relocation must be approved and carried out by authorized conservation professionals following applicable permits and conservation protocols. Do not publish precise nesting-ground coordinates.

## Design identity

The colours are inspired by the Maleo itself: black plumage, warm peach-coloured underparts, orange-yellow face, and Sulawesi forest foliage. The wing-flutter sound is **synthesized with Web Audio**, not presented as a genuine recording of a Maleo bird.
