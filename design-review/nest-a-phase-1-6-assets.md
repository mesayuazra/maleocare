# Nest Zone A Phase 1.6 assets

Phase 1.6 keeps the Phase 1.5 camera, terrain, and animated meshes. Four new WebP image maps supply surface and foliage detail. The existing localized habitat artwork is a composed scene and has baked lighting and perspective, so its pixels are unsuitable for repeatable 3D materials.

## GLBs for a higher-fidelity pass

| Asset | What to author | Placement |
| --- | --- | --- |
| Buttressed dipterocarp | Fluted trunk, asymmetrical root flares, thick forks, separate leaf canopy | Replace the foreground right tree at its existing anchor |
| Leaning fig and slender emergent | One low branching tree with spreading roots and one narrow high-canopy silhouette | Replace selected left and midground trees, using the existing anchors |
| Stream basalt kit | Three interlocking shapes: low slab, rounded boulder, fractured rock. Include mottled moss on top and darker wet faces | Replace the largest existing bank rocks; seat slabs into the shallows and stagger clusters along the waterline |

Use self-contained glTF 2.0 GLBs with meter scale, Y up, and ground-level pivots. Target roughly 8,000–15,000 triangles for a foreground tree, a lower-detail variant for midground placements, and 400–1,500 triangles per rock. Share one atlas per asset family where practical. Keep leaf materials alpha-masked and foliage meshes separate from trunks so vertex wind can stay on foliage only. Packed base color, roughness, and normal maps can add detail at close range.

Load the GLBs only on the prototype route. Replace selected meshes at the existing anchors, retaining the procedural forest for distant coverage. Instance repeated rocks. Use each rock's actual placement to position the nearest shoreline highlights. Verify the nesting mound stays visible from both existing aspect ratios and measure draw calls and frame time on an integrated-GPU laptop.

## Material images

Generated with the built-in ImageGen tool, then resized and encoded as WebP under `public/assets/zones/nest-a-3d/`. The leaf tiles have an eight-pixel gutter and retain their transparency.

- `bark.webp` — Square seamless game albedo material for a tropical forest trunk, orthographic flattened bark, naturally flaking cinnamon-brown coarse bark and irregular small silver cream lichen patches, dark cracked ridges running vertically with much irregular interruption and fine pores. Painterly naturalism, rich fine detail with neutral diffuse lighting. Full bleed, matching opposing edges, uniform scale, no tree silhouette, shadows, text, border or layout.
- `sand.webp` — Square seamless game albedo texture, top-down close-up of warm tawny volcanic nesting sand in an Indonesian forest, soft mixed ochre and beige granules, tiny charcoal grains and sparse pinhead pebbles, subtle scuffed lighter and darker areas, fine hand-painted naturalism, even diffuse light, full bleed matching edges. No large objects, no horizon, no text.
- `stone.webp` — Square seamless game albedo texture of tropical stream basalt with crisp fine charcoal and umber fracture detail and irregular small pale lichen freckles, subtle moss-green streaks and moss specks, soft painterly naturalism, neutral diffuse lighting, uniform close-up scale. Full bleed matching edges, no isolated rock silhouette, water, border, or text.
- `leaves.webp` — Asset is a tightly composed square 2x2 game foliage atlas on transparent background. Exactly four separate painted leaves, one in each equal quadrant, each upright with tip straight up and petiole straight down, centered within its quadrant with small transparent gaps. Upper left broad elliptic lime/olive tropical leaf, upper right lanceolate deep emerald tropical leaf, bottom left broad dark forest green leaf with asymmetric wavy torn edges, bottom right dry warm rust brown leaf with irregular curled silhouette. Each occupies almost the same bounding width and length in its quadrant. Visible branching veins, small imperfections and subtly mottled color, painterly naturalism, flat diffuse lighting, top view, no shadows, labels, borders or other elements.
