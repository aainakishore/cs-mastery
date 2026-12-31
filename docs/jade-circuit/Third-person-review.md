# Bellvine · Two-lead motion review

The user rejected T1 Walk I, T2 Walk II, T3 Jog, T4 Take a seat, T5 Hammering, T6 Drinking, T7 Join a friend and T8 Conversation. All eight require replacements. A1–D3 remain timing references only. U1–U4 remain rejected. Do not use these takes to animate the leads.

## What to show before gameplay implementation

Keep [the swordsman](../../Unreal/JadeCourtyard/References/Swordsman.png) and [Sui Wen](../../Unreal/JadeCourtyard/References/Sui-Wen.png) visible together in [Revised](../../public/jade/court/Revised.glb). Replay the same performance twice, following each lead in turn. No substitutes. A preview does not authorize gameplay changes.

| Decision proposed | Other options considered | Why |
|---|---|---|
| Two full-screen follow views of the same take | Split screen, unrelated paths | Compare feet, posture and cloth at full resolution without changing the performance. |
| Begin on the open paving between the tea house and willow | Start through the gate, along the landing | Both full silhouettes fit side by side. The current gate constrains player centres to a 1.04 m strip. |
| Use dry dusk for the first comparison | Rain, snow, daytime | Keep D lighting while leaving feet and swords visible and umbrella movements undecided. |

## Checks and assumptions

The browser and Unreal project courtyard GLBs match byte for byte. The scene contains 256,924 triangles, ten environment meshes, no skins and no animations. The Unreal project reference sheets are PNGs. No rigged lead files were found in the accessible project or prior review folders.

For planning only, two parallel lanes at x = ±0.75 m from z = 4 to −4 passed 246 terrain and obstacle samples including offsets of ±0.35 m. A 16:9 projection from 3.55 m behind either lane, 1.55 m high, with a 50° vertical field of view fit the assumed 2.1 m high by 0.7 m wide envelopes. These values are framing allowances, not approved body measurements. Repeat with the actual hair, scabbards, robes, motion and camera occlusion before deciding on spacing.

No game code changed. No character motion, rig fitting, clipping, facial capture or runtime performance was tested. Unreal Editor was not located and the Metal compiler failed to run. The key missing evidence is actual motion capture retargeted to both approved 3D leads.
