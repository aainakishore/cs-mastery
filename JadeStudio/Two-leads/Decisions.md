# Bellvine · Rig and capture fitting

Review only. The user rejected T1–T8, which remain excluded along with U1–U4 and the timing-only A1–D3.

| Decision proposed | Other options considered | Why |
|---|---|---|
| Build separate skinned preview rigs | Wait for MetaHuman authoring, use generic actors | Check the approved silhouettes on the available Mac before changing gameplay. |
| [CMU 35_02](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-035-039/35) for the swordsman and [37_01](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-035-039/37) for Sui Wen | Swap performers, share one take | Compare a normal stride with a slower walk on the same path. Neither take is approved. |
| Continue Sui Wen’s apricot outer silk and teal sash around her back | Plain back, new decorative panel | Her reference shows only a partial costume. Preserve existing colours and motifs. |
| Replay the common 3.37 seconds at recorded speed | Speed up Sui Wen, repeat the shorter clip midway | Keep natural cadence. The shared preview cuts the last part of her capture. Both GLBs contain the full walks minus calibration. |
| Side by side with a slight starting offset and switchable cameras | Separate edits, single trailing camera | Compare the exact same moment from either character. |
| Bone-weighted cloth, sculpted hair and fixed expressions | Cloth simulation, facial animation | Isolate walking and silhouette. Hair, cloth, fingers and faces need a separate pass. |
| Neutral dry dusk | Rain, snow | Show the feet without adopting an unapproved umbrella take. |
| Remove initial calibration poses and adjust vertical root height from sole geometry | Keep raw export offsets | Avoid a first-frame arm snap and buried boots after retargeting. |

## Evidence and limitations

This is a separate preview, with no integration or release approval. The costumes, colours, ornaments and straight scabbards are modelled from the reference PNGs. Faces are simplified original approximations, not scanned likenesses. Each rig has 21 joints. Sui Wen is scaled to 94.8% in the scene. Both poses come from the CMU Graphics Lab Motion Capture Database funded by NSF EIA-0196217, converted by cgspeed and sourced via Shriinivas/cmubvh. These are existing recordings new to this project. No previous rejected takes are used.

The browser viewer contains the exact revised environment GLB and both animated GLBs. Pause, orbit, replay, half speed and both camera selections were checked. The camera resets at the end of each pass. Independent walks can drift apart. The sole check measures the lowest vertex relative to a level plane. It does not certify foot locking, robe clearance or collisions. No facial rig, finger performance, physical cloth, combat, NPC routines, MetaHuman or Unreal import test. This preview is scoped to the two walking performances.

To rebuild from the repository root with the supplied BVHs in a separate output directory, run make.mjs, assemble.mjs and verify.mjs with Node, each with the directory path as its first argument. The viewer uses Three.js under the included MIT license.
