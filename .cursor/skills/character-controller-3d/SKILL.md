---
name: character-controller-3d
description: 3D camera & character movement — third-person orbit, first-person look, physics-based character controller (capsule, step/slope/ground snap), Rapier/Jolt/PhysX selection. Use when building or fixing 3D player movement.
---
# 3D character controller & camera
Source basis (original summary, checked 19 Dec 2026): jrouwe/JoltPhysics ~13k★ MIT; dimforge/rapier ~6.4k★ Apache-2.0/MIT; godotengine/godot ~122k★ MIT. No code copied.
## Controller choice
- Kinematic capsule controller (move-and-slide with depenetration) for players: predictable, no physics jitter, works with any engine. Dynamic rigidbody only when physics interaction IS the game.
- Engine picks: web/three.js → Rapier (WASM, character controller built in); Godot → built-in CharacterBody3D (Jolt backend); Unity/Unreal → PhysX character controller. Don't vendor a physics engine into a judged static entry — hand-roll capsule-vs-AABB/heightfield.
## Movement core
- Fixed timestep simulation + render interpolation (see physics-tuning). Gravity, jump velocity from desired height/time-to-apex, coyote time + jump buffer carry over from 2D.
- Ground snap (snap length ~0.3–0.5m) for slopes/stairs down; step offset up; max slope angle ~45–50° with slide beyond it; floor normal from the hit, not assumed up.
- Acceleration/deceleration curves separate for ground/air; air control fraction ~0.3. Turn rate limits for third-person facing; movement relative to camera yaw.
- Capsule radius/height sized to doorways first; crouch shrinks height with ceiling check before standing.
## Cameras
- Third-person orbit: yaw/pitch rig, pitch clamp, spring-arm collision (sphere cast, pull-in fast, push-out slow), shoulder offset, FOV kick on sprint (see camera-systems, game-feel).
- First-person: yaw on body, pitch on head, sensitivity + invert options, head-bob subtle or off, weapon/viewmodel separate FOV.
- Pointer lock for mouse look on web; gamepad right-stick with deadzone + acceleration curve (see input-systems).
## Pitfalls
- Tunnelling at speed → CCD or substeps on the capsule sweep. Sticking on walls → slide projection, skin width. Jitter on moving platforms → inherit platform velocity, parent or delta-move. Camera through walls → spring arm, never just near-plane hope.
- Test matrix: stairs up/down, steep slope, low ceiling, moving platform, jump onto ledge edge, sprint into wall corner.
