---
name: threejs-postprocessing-polish
description: Post-processing polish for three.js games — bloom, tone mapping, vignette, anti-aliasing, colour grading and speed effects that make screenshots look premium without washing out HUD. Use when a 3D game looks flat or needs a visual-quality pass.
---

# Three.js post-processing polish

Source vetted 18 Dec 2026: pmndrs/postprocessing — post-processing
library for three.js, ~3,105 stars, Zlib, active (pushed Dec 2026);
concepts cross-checked against official three.js addons
(UnrealBloomPass, OutputPass) in mrdoob/three.js (~121k stars, MIT).
Many-star rule satisfied. Original markdown only: no code copied.
Judged entries are static/no-network and authorship-scored, so implement
a small original pass chain (or vendored three addons only if kit allows);
never CDN a library into the entry.

Already on hand before this: shader-programming (raw GLSL), game-feel,
game-vfx-particles. Gap filled: no disciplined full-screen grade chain —
the difference between "flat demo" and "premium screenshot" for judges.

## Chain order (keep it short: 3-4 passes max)
1. Render scene to HDR-ish target (half float if available).
2. Bloom: threshold high (~0.85) so only sun, ring gold, runway/PAPI
   lights, engine glow and instrument lamps bloom — never the whole sky.
   Strength modest (0.35-0.6), radius small; bloom is seasoning.
3. Grade pass (one custom shader): ACES tone mapping, slight saturation
   + vibrance lift for sky/sea blues, gentle contrast S-curve, vignette
   (darken corners ~15%, keeps centre + HUD readable), film grain off or
   near-zero for bright casual look, dither to stop sky banding.
4. Anti-aliasing: renderer MSAA where possible, else FXAA/SMAA pass last;
   jagged ring/runway edges read as "cheap" in stills.

## Flight-specific moments
- Speed: subtle radial blur / FOV widen + wind streaks at boost only;
  centre stays sharp so ring + HUD remain readable in cover shot.
- Stall/damage: red edge vignette pulse synced with warning label
  (<=3 flashes/s, reduce-flash toggle), never full-screen red wash.
- Golden hour: warmer grade + longer sun glitter; storm: desaturate,
  cooler, fog closer; night: lamps/runway bloom carries the frame.
  Grade presets are data per mission variant (environment skill).
- Ring pass: brief gold bloom flare at ring + score pop (VFX skill);
  flare decays <0.4 s so screenshots catch glow, not whiteout.

## Readability guardrails (judge screenshots first)
- HUD is DOM/canvas above the grade chain or exempt from bloom/vignette;
  ALT/SPD/HDG numerals must stay crisp at thumbnail size.
- Bright frame overall: mid-tone sky, plane lit, terrain colours clear;
  post must not turn a day scene into dark neon (matrix rule).
- Compare staging with/without chain at thumbnail size; keep the version
  where ring, plane silhouette and HUD read in one second.

## Performance / fallback
- Half-resolution bloom, merged grade shader, cap pixel ratio (<=1.5),
  auto-disable bloom+blur if fps low or headless smoke; game must look
  acceptable with chain off (lighting/colours carry it, post enhances).
- Smoke: chain on/off renders, no console errors, screenshot luminance
  sane (not blown white, not crushed black), fps recorded.
