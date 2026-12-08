MALEOCARE — COMPLETE VISUAL ASSETS (MAP + 8 CAMERAS)

This bundle is intended for the EXISTING Next.js project. Do NOT create a new project.

1) Make a backup or Git commit of your current Next.js project.
2) Extract this ZIP.
3) Copy the contents of the included public/ folder into YOUR PROJECT'S public/ folder.
   Merge, do not replace/delete the rest of public/.
4) Copy camera-manifest.json and CODEX_REPAIR_PROMPT.md to your project root, alongside package.json.
5) Give CODEX_REPAIR_PROMPT.md to the Codex VS Code agent.
6) Run npm run dev from the project root and open the terminal's localhost URL.

FILES:
- public/assets/maps/habitat-day.png
- public/assets/maps/habitat-night.png
- public/images/cameras/cam01-day.webp ... cam04-night.webp
- camera-manifest.json
- CODEX_REPAIR_PROMPT.md
- references/interaction-target.png (REFERENCE ONLY; do not render as website background)
- references/camera-contact-sheet.jpg (REFERENCE ONLY)

Map images are independent illustrations, so their terrain is not perfectly aligned.
For perfectly consistent moving markers across modes, either keep the day map and apply
an animated night lighting overlay, or use separate normalized marker calibrations.
These are visual mockup assets, not live camera feeds or GPS positions.

Do NOT delete old assets until the application is updated and all old references have
been checked. The 8 camera images are stills; pan simulates lateral camera movement.
