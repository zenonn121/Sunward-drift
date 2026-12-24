---
name: threejs-materials-lighting
description: PBR materials, lighting, reflections and environment for 3D games — MeshStandard/PhysicalMaterial, scene.environment/IBL, tone mapping, Godot WorldEnvironment equivalents, device-tier quality. Use when a 3D scene looks flat, black, washed out or plasticky.
---
# 3D materials & lighting (PBR)
Source basis (original summary, checked 19 Dec 2026): mrdoob/three.js ~121k★ MIT; godotengine/godot ~122k★ MIT. No code copied.
## Material choice
- Default lit surface: MeshStandardMaterial (metalness/roughness PBR). MeshPhysicalMaterial only for clearcoat/transmission/sheen/iridescence heroes — it costs more; never blanket-apply.
- Unlit (MeshBasicMaterial) for HUD-like glows, sky, emissive markers. Toon/Lambert for stylised low-end.
- Metalness is binary in practice: 0 dielectric or 1 metal; roughness carries the look. Coloured metal = tint in base color, dielectric base stays bright.
- Color maps (map/emissive) are sRGB; data maps (roughness/metalness/normal/AO) are linear — wrong colorSpace = washed or crunchy.
## Lighting rig
- Image-based lighting first: scene.environment (HDR equirect or PMREM from a RoomEnvironment/sky) gives reflections + ambient in one; then one key DirectionalLight with shadows, optional hemisphere fill. Black PBR = no environment and no lights.
- Godot equivalent: WorldEnvironment (sky, ambient/IBL, tonemap, glow, fog, SSAO/SSR) + DirectionalLight3D. Same recipe, different names.
- Tone mapping ACESFilmic + exposure tuned on the hero screenshot, not by numbers; output color space sRGB. See threejs-postprocessing-polish for bloom/vignette on top.
- Shadows: one shadow-casting light, tight shadow camera bounds, PCFSoft; bake/AO texture for static sets on low tiers.
## Reflections
- Env map intensity per material (envMapIntensity) — polished metal/glass high, matte low. Planar Reflector only for a hero floor/water and only on high tier; SSR is a post effect, budget it.
- Transmission glass needs something behind it + environment to read; thickness/attenuation sell volume.
## Device tiers
- High: physical materials, shadows 2048, env HDR, post on. Mid: standard only, shadows 1024, post light. Low/mobile: Lambert/toon or baked, no transmission/SSR, pixelRatio capped 1.5–2.
- Judge screenshots: hero material must read in one second — one glossy, one matte, one emissive accent beats uniform roughness.
## Pitfalls
- aoMap needs second UV channel. Normal map green-channel flip (OpenGL vs DirectX). Emissive without bloom still needs tone-map headroom. Fog colour must match sky horizon or terrain edge glows.
