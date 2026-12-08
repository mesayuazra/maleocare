# MaleoCare — Stage 1–3 Design Review Pack

**Use these files as visual references, NOT as finished user-interface screens or existing app assets.**

## Meaning of file prefixes
- `current-*`: screenshots of the user's existing Next.js implementation, used to diagnose behavior.
- `approved-*`: the visual direction to reproduce as real React/Tailwind components.
- **Do not embed these full screenshots into the website** as UI backgrounds. Only the bird pin crops may be used as genuine marker images, provided the files are copied into `public/` and correctly referenced.

## Files
| File | Role |
|---|---|
| `current-homepage.png` | Existing homepage: keep the working illustrated map but remove unused controls / routes |
| `current-camera-popup.png` | Existing popup: preserve functional camera preview + See Full Details |
| `approved-homepage-style.png` | Visual hierarchy & palette reference; NOT an instruction to recreate every item literally |
| `approved-recent-events.png` | Layout target for opening View All event history |
| `approved-predator-popup.png` | **Latest approved predator popup:** a single Send Alert to Ranger button; no ranger picker or names |
| `approved-tracker-adult-default.png`, `approved-tracker-adult-active.png`, `approved-tracker-adult-last-seen.png` | Adult Maleo tracker marker states |
| `approved-tracker-chick-default.png`, `approved-tracker-chick-active.png`, `approved-tracker-chick-last-seen.png` | Chick tracker marker states |

## Scope for this round: Stage 1–3 only
1. Header cleanup: remove notification bell, profile, dropdown.
2. Recent Events: make View All work; each row must point to the correct record. ML-002 should focus the ML-002 record, **not** open arbitrary CAM 04.
3. Remove only the 3 white/cyan/yellow **patrol routes** (and patrol legend). Retain colored individual **Maleo movement trails** and animation.
4. Change tracker appearance to distinct adult/chick markers. Position can animate on looping paths; **do not rotate the whole portrait pin 360 degrees**, and remove `Replay` labels. A Last Seen tracker must not move unless new data appears.
5. Two unique monitor-lizard sightings => each opens its **own** popup with real association by `sightingId`, not a CAM 01 fallback.
6. Predator popup: show species/image, location, last seen, observation source, nearby site, risk status, **ONE main button: Send Alert to Ranger**. No Yusuf/Sitti selection panel, no `Assign / Notify Ranger`, and no extra Sighting History button required.
7. Clicking that button should **immediately** create an alert record in client state, display brief success feedback, update Recent Events and change status to `Alert sent` or `Pending ranger response`. Prevent accidental duplicates; allow re-alert only with explicit reset/retry. Do not claim a real external message was delivered.
8. **No Stage 4 site-detail redesign yet.** Preserve existing navigation and camera behavior.

## Important data consistency
- Predator popup's CAM 01 / Nest Zone A / time shown in reference image are **example placeholders**. Render actual data per sighting from project state. Do not make both markers open CAM 01.
- Tracker labels are `ML-001`, `ML-002`, `ML-003` according to actual project data. Do not hardcode adult vs chick on IDs without checking the case mapping.
- Treat any mockup figures / percentages / labels as illustrative, not as facts or required data values.

## Media / design hygiene
- `design-review/` belongs at the **root** of the VS Code project, next to `package.json`, **not in `public/`**.
- The status-pin PNG crops are clean, separate files, and can be copied to `public/assets/trackers/` if the team chooses to use them.
- `README.md` and the reference files should not be rendered to visitors.

## Verify before completion
- Recent Events View All opens, closes, scrolls, and links correctly.
- Adult vs chick visual differences clear; markers move and do not spin, last-seen is stationary.
- No patrol route on map or legend.
- Each predator marker opens its own record and `Send Alert to Ranger` updates local state / events without ranger picker.
- Map and camera popup + See Full Details remain working.
