---
name: arcade-flight-model
description: Arcade-but-credible flight model for browser flight games — lift/drag/thrust, stall, banking turns, landing, wind, chase camera and aviation instruments (ALT/SPD/HDG, artificial horizon). Use when building any plane/helicopter game that must feel like flying, not a spaceship on rails.
---

# Arcade flight model

Source vetted 18 Dec 2026: JSBSim-Team/jsbsim — open-source flight
dynamics & control library, ~2,390 stars, 644 forks, LGPL-2.1, active
(pushed Dec 2026), used by FlightGear. Many-star rule satisfied. This
skill is original markdown only: no repo code copied, cloned, or run.
JSBSim is a full C++ FDM; a judged browser entry distils its *concepts*
(forces, axes, stall, trim) into a small original module for authorship.

Already on hand before this: threejs-gameplay-systems (generic physics),
camera-systems, input-systems, game-feel. Gap filled: nothing modelled
lift, angle of attack, stall, coordinated turns or landing.

## State (one module, e.g. flight.js)
- position, quaternion orientation (never Euler for the plane itself —
  gimbal lock in loops/rolls), velocity vector in world space.
- throttle 0..1, airspeed = |velocity - wind|, angle of attack (AoA)
  between nose direction and velocity direction, bank/pitch/heading
  derived from quaternion for HUD only.
- Fixed-step integrate (e.g. 120 Hz substeps, dt clamped) so handling is
  frame-rate independent; render interpolates or just uses latest state.

## Forces (the JSBSim quartet, arcade-tuned)
1. Thrust: along nose, throttle * maxThrust; spool lag (throttle chases
   target at ~1.5/s) so engine feels heavy, audio pitch follows spool.
2. Lift: perpendicular to velocity in the wing plane, magnitude
   k * airspeed^2 * liftCurve(AoA). liftCurve rises to ~15 deg then
   falls off sharply — that falloff IS the stall. Bank the plane and
   lift tilts with it: horizontal component turns the plane. Never
   script turning directly; turning must come from banked lift.
3. Drag: opposite velocity, parasite (speed^2) + induced (lift^2 /
   speed^2) so hard turns bleed speed and dives gain it.
4. Gravity: constant down; in a dive it accelerates, in a climb it
   decelerates — energy management emerges for free.
- Torque side: pitch/roll/yaw rates from stick input with damping;
  roll rate fastest, pitch medium, yaw mostly automatic coordination
  (small rudder into the turn) + manual rudder keys for sideslip.
- Stability assists (arcade): gentle auto-level roll when stick centred,
  pitch trim toward level at cruise, AoA limiter softening before stall.
  Assists fade at high difficulty; never remove stall entirely.

## Stall, spin, recovery (must be visible + labelled)
- AoA past critical or airspeed below stall speed: lift collapses, nose
  drops, buffet shake (game-feel small tier), red STALL warning on HUD,
  falling audio tone. Recovery = nose down + throttle, speed rebuilds.
- Ground effect: extra lift + less drag within one wingspan of ground —
  makes landings float believably; flare = pitch up in ground effect.
- Landing check: sink rate + bank + alignment at touchdown decide
  SMOOTH / HARD / CRASH grading for the result screen; gear smoke VFX.

## Wind & weather
- Wind vector added to airspeed; gusts = seeded noise on wind, stronger
  in storm variant; crosswind landing is a named mission, not a surprise.
- Thermals/updrafts over sunlit terrain optional: vertical lift columns
  shown by circling birds/particles so the player can read them.

## Controls
- Keyboard: arrows/WASD pitch+roll (note: flight-sim convention pulls
  back = nose up; offer invert toggle, default arcade up = up for casual
  judges, say so in how-to), Shift/Ctrl or W/S throttle, Q/E rudder,
  Space boost/brake. Mouse: pointer offset from centre = stick, with
  deadzone + on-screen stick indicator. Gamepad optional.
- Control surfaces deflect visually (ailerons/elevator/rudder/prop blur
  or jet glow) from the same input values — screenshot credibility.

## Chase camera (with camera-systems)
- Behind + above, lagged position (spring), look-ahead toward velocity
  direction + next ring; FOV widens slightly with speed (game-feel FOV
  punch, capped). Plane stays large in frame, horizon visible, ring or
  runway ahead — the brief's cover composition. Cockpit toggle optional:
  instruments lit, nose/prop in frame, same HUD numbers.

## Instruments (HUD, brief requires ALT/SPD/HDG)
- ALT ft (above sea) + AGL when low, SPD knots, HDG degrees + compass
  tape scrolling, artificial horizon ball (pitch ladder + bank ticks),
  vertical-speed indicator, throttle bar, stall + gear warnings.
- Big numerals, high contrast, dark panel chips on bright sky; values
  update from flight state only (single source of truth, game-ui-ux).
- Objective marker: edge-clamped arrow + distance to next ring/runway.

## Tuning targets (arcade, verify by smoke test)
- Level cruise holds altitude hands-off within a few % for 10 s.
- Full bank turn changes heading >= 30 deg in 3 s and bleeds speed.
- Slow flight stalls: nose drops, altitude loss, recovery by diving.
- Dive gains speed, climb loses it (energy), loop possible at high speed.
- Landing on runway at low sink = SMOOTH; assert all in headless smoke.

## Screenshot rules
- Cover: banked turn (shows lift/turn), contrails, ring ahead, HUD
  ALT/SPD/HDG + horizon ball readable, terrain recognisable below.
- Second shot: stall or landing moment with warning/grading label —
  proves the flight model exists, per-item, not census claims.
