---
name: 3d-world-pipeline
description: Our free 3D world-building pipeline for browser games (make.fun 3D entries, VOIDFALL) — procedural three.js scenes, CC0 models/textures/HDRI via Poly Haven API, generated hero sprites, skeletal/sprite animation. Use when a game needs a 3D world, terrain, props, PBR look, or models without a GPU or Blender.
---

# 3D world pipeline (our version)

Built 22 Dec 2026 from the "5 free plugins to build 3D worlds" video
(MapAnything, Blender MCP, Hunyuan3D-2, UniRig, Poly Haven), mapped to what
actually runs here: **this VM has no GPU and no Blender** (verified 22 Dec),
so heavy reconstruction/image-to-3D/auto-rig models cannot run locally.
Everything below is free, no signup, no API key. Companion skills:
`blender-asset-pipeline` (GLB budgets/LOD/validation), `threejs-*`
(scene/materials/lighting/gltf-loading/postprocessing), `create-game-assets`,
`free-apis-no-signup` (CC0 source list: Kenney, Quaternius, Poly Haven).

## Mapping: video plugin -> our equivalent

| Video | Their job | Ours |
|---|---|---|
| MapAnything (Meta) | photos -> 3D world reconstruction | Procedural three.js world (heightfield terrain, instanced props, sky/nebula shaders). Photo reconstruction only via a hosted free demo if a brief truly needs a real place — never local, check output licence before shipping. |
| Blender MCP | AI drives Blender scene | We write three.js scene code directly in named modules — no MCP server needed. Blender headless (`blender -b -P script.py`) is an optional route only if a game truly needs baked assets (lightmaps, retopo, UV work): ~350 MB install, CPU render slow, work on copies. Default: skip. |
| Hunyuan3D-2 | image -> 3D model | CC0 models first (below). Hero subjects: generated sprite/texture on procedural geometry (make.fun rule: generated sprites, never code-drawn characters/vehicles). Image-to-3D hosted free spaces are last resort: licence of output often unclear, quality/topology poor for games, verify before use. |
| UniRig | auto-rig + skinning | three.js skeletal animation for rigged CC0 GLBs (Quaternius/KayKit ship rigged+animated); procedural bone posing for simple rigs (turrets, arms, landing gear); multi-frame sprite sheets for 2D characters. Auto-rig tools only hosted, same licence caution. |
| Poly Haven | CC0 textures/HDRI/models | Same, directly: public API, no key. Helper: `scripts/polyhaven.py` in this skill. |

## 1. World / scene (MapAnything slot)
- Terrain: seeded heightfield (simplex/value noise) -> PlaneGeometry
  displacement + vertex colours or splat by height/slope; one draw call.
  Space: planet limb sphere with fresnel atmosphere shader + cloud layer,
  nebula skybox shader, star points — VOIDFALL pattern.
- Props: InstancedMesh for repeated rocks/trees/buildings (hundreds of
  props, few draw calls — kart revision3d pattern: ~1,002 props merged
  into 31 meshes). Merge static geometry sharing a material.
- Layout from data: hand-laid control points / seeded placement with
  distinct silhouettes per map (kart revision5 lesson: shared recipes with
  seed jitter read as samey).
- Lighting: hemisphere + directional with shadows, ACES tone mapping,
  fog for depth. HDRI environment only when reflections matter (section 5).

## 2. Scene control (Blender MCP slot)
- Scene = code: one-job modules (`terrain.js`, `props.js`, `sky.js`,
  `materials.js`), seeded RNG so screenshots are reproducible.
- Preview loop: Playwright headless Chromium screenshot at judge size,
  compare staging variants, pick best per slot (make.fun rule).
- Blender headless only for baked assets; scripts idempotent, print a
  budget report (tris/materials/textures/size). Never an MCP server
  driving a GUI we don't have; treat any cloned Blender script as code
  execution (review first, work on copies).

## 3. Models (Hunyuan3D-2 slot)
Order of preference:
1. **CC0 packs**: Kenney (CC0, stylised low-poly, glTF), Quaternius
   (per-pack licence — check each), KayKit, Poly Haven models (CC0,
   photoscanned, heavy: decimate + downscale textures before web use).
2. **Procedural geometry + generated texture/sprite**: hero ships/vehicles
   as greebled procedural hulls with generated panel textures and engine
   glow (VOIDFALL direction; never copy watermarked stock).
3. **Hosted image-to-3D** (Hunyuan/Tripo free tiers): last resort only,
   output licence + topology check mandatory, retopo/decimate after.
- Budgets (from blender-asset-pipeline): hero 20-50k tris, prop
  0.5-5k, background <500; GLB default; Draco/Meshopt if loader supports.

## 4. Rigging / animation (UniRig slot)
- Rigged CC0 GLB + AnimationMixer clips (idle/walk/attack) when available.
- Procedural rigs: Object3D bone hierarchies posed in code — turret
  tracking, recoil, landing gear, docking arms, driver lean/steer
  (kart pattern). Alive rules still apply: idle breathing/sway, natural
  position against interacted objects, never a stiff slid sprite.
- 2D characters: generated multi-frame sprite sheets (walk cycles),
  not single-sprite sliding.

## 5. Look: Poly Haven CC0 PBR + HDRI (same as video)
Helper script (tested live 22 Dec 2026):
```
python3 scripts/polyhaven.py search "metal plate"            # textures
python3 scripts/polyhaven.py search "rock" --type models
python3 scripts/polyhaven.py search "sunset" --type hdris
python3 scripts/polyhaven.py files metal_plate               # all maps/res/sizes
python3 scripts/polyhaven.py download metal_plate --res 1k --out assets/
python3 scripts/polyhaven.py download kloppenheim_06 --map hdri --res 1k --format hdr --out assets/
```
- API: `api.polyhaven.com/assets?t=textures|hdris|models`,
  `/files/<id>` -> map -> resolution -> format -> url. No key, CC0,
  commercial use, no attribution required.
- Texture budget for browser games: **1K default, 2K only for hero
  surfaces** (main ship hull, planet, station — VOIDFALL rule), never
  4K-8K in a web bundle. JPG for diffuse/roughness, PNG only for
  alpha/normals when needed. A 1K diffuse jpg is ~0.3-0.7 MB
  (metal_plate 1k measured 692,234 bytes); diffuse+roughness+normal
  at 1K ≈ 1.5-2 MB per material — count materials against the bundle.
- make.fun bundles: screenshots ≤256 KiB each and entries judged from
  screenshots + source outline; keep total assets lean (kart standalone
  ~700 KB, escape ~2.7 MB are proven sizes). Prefer procedural textures
  (canvas-generated) when a PBR set would blow the budget.
- HDRI: 1K .hdr for environment lighting/reflections is plenty in
  browser; tonemapped jpg as visible sky only if it fits the theme.
  Space scenes usually better with shader sky + point/directional lights.
- Models from Poly Haven: `files` lists glTF plus texture dependencies —
  download the whole include set, then decimate/downscale; photoscanned
  props are far over web budgets raw.

## Honest limits
- No local MapAnything/Hunyuan3D/UniRig: no GPU. Hosted free demos exist
  but queue, cap resolution, and licence terms vary — verify per use.
- CC0 photoscanned assets look realistic but heavy and generic; stylised
  CC0 (Kenney) is light but reads low-poly. Cohesive single style per
  game beats mixing (make.fun art rule).
- Procedural worlds need hand-tuned seeds/layouts to avoid samey maps.
