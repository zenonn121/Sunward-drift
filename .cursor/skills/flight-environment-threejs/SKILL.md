---
name: flight-environment-threejs
description: Sky, sun, terrain, water, clouds and landmarks for three.js flight/outdoor games — recognisable island/coast world, day/weather variants, fog and lighting that read in screenshots. Use when a 3D game needs a living outdoor world, not a flat ground plane.
---

# Flight environment (three.js)

Source vetted 18 Dec 2026: mrdoob/three.js — official JavaScript 3D
library, ~121,000 stars, MIT, active; its examples include Sky
(Preetham daylight), Water (ocean shader) and terrain/lighting demos.
Many-star/official rule satisfied. This skill is original markdown only:
no example code copied. Judged entries (static, no network) implement
their own small world module; three itself is the vendored engine.

Already on hand before this: procedural-gen (generic noise terrain),
shader-programming, threejs-scene-setup. Gap filled: no recipe tying
sky/sun/fog/water/clouds/terrain/landmarks into one readable flight world.

## World layout (one module, e.g. world.js)
- Island/coast: heightfield plane (e.g. 256x256 over 8x8 km) from seeded
  value/simplex noise, radial falloff so edges sink under water; a
  flattened strip carved for the runway + apron; harbour bay on one side.
- Vertex colours by height + slope: sand beach, grass, forest darkening,
  rock on steep slopes, snow only on the highest peak. Colour bands must
  read from altitude in a screenshot — exaggerate contrast slightly.
- Height function shared: terrainHeight(x,z) used by mesh, collision,
  landing check, tree/house placement and minimap — one source of truth.

## Sky, sun, fog, light (match them or it looks fake)
- Sky: gradient dome shader (zenith/horizon/sun glow) or Preetham-style;
  sun disc + halo; horizon colour = fog colour = water horizon tint.
- Fog: linear, near ~2 km far ~9 km, so rings/landmarks pop before fog;
  storm variant closes fog in and greys the palette.
- Light: directional sun with shadows (one tight shadow camera following
  the plane) + hemisphere sky/ground bounce. ACES tone mapping, exposure
  tuned so white plane/clouds do not blow out (postprocessing skill).
- Variants as data, not code: day / golden sunset / storm / night —
  sun angle+colour, sky uniforms, fog, water colour, lamp emissives on.
  Each variant is a named mission condition, shown in screenshots.

## Water
- Large plane, animated normal perturbation (procedural, two scrolling
  noise octaves), fresnel to sky colour, sun specular glitter path,
  shore foam ring where terrain height crosses 0. Gentle vertex swell
  optional; from altitude the glitter + foam carry the read.

## Clouds (living world, brief-friendly)
- Instanced soft billboards/puff clusters at 2-3 altitude layers,
  drifting with wind, casting no shadow (fake blob shadow optional);
  plane punches through with VFX puffs (game-vfx-particles).
- Keep a clear corridor over runway + ring course so objectives stay
  readable; clouds frame the cover shot, never hide the ring.

## Landmarks & life (recognisable terrain, demonstrated depth)
- Named, labelled-on-minimap landmarks: lighthouse (rotating beam at
  dusk/night), bridge, harbour with boats, town blocks with lit windows,
  wind turbines turning, waterfall off the peak, radio mast with blinking
  beacon. Each is a course waypoint or mission anchor — per-item proof.
- Moving life: birds circling thermals, boats with wakes, cars on a coast
  road, flags/windsock showing wind direction at the runway.
- Trees: instanced cones/cross-quads by height band + slope, thousands
  cheap; houses instanced boxes with roof colour variety near harbour.

## Runway & course dressing
- Runway: dark strip, white threshold + centreline dashes, numbers,
  edge lights (emissive, bloom-friendly), PAPI lights red/white by glide
  slope, windsock. Rings: gold torus, pulsing emissive, next ring
  highlighted + beacon column of light so it reads from kilometres.
- Start staged mid-action for cover: banked over coast, ring ahead,
  lighthouse + town + water in frame, HUD numbers big (matrix rules).

## Performance
- Instancing for trees/houses/clouds/lights; merged static geometry for
  landmarks; one shadow light; fog culls detail; cap pixel ratio.
- Smoke: terrainHeight at runway = flat, water at 0, landmark count,
  variant switch changes sun/fog, no console errors, fps sane headless.
