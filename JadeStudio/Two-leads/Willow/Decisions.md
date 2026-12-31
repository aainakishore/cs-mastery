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

## Silk fitting · second review

| Decision | Other options considered | Why |
|---|---|---|
| Separate face profiles, contoured eyes and cheek shading | Apply the oblique concept portraits as textures | Keep the face dimensional when the camera rotates. |
| Tapered locks with contrasting combs and ribbons | A single solid ponytail, simulated individual hairs | Distinguish the leads in the rear view at browser resolution. |
| Bake separate delayed hair and robe deformations from captured hip motion | Rigid skin weights alone, full collision cloth | Preserve the recorded steps and make the drape repeatable when scrubbing. |
| Add an orbitable Portrait toggle | Fixed close-up images | Review the actual moving mesh under courtyard light. |

Both follow views use the same recorded takes as the first fitting. These stylized faces still lack detailed skin, independent eye movement and facial capture. The robe and hair response approximates inertia without solving collisions. The game remains unchanged.

## Drape review

| Decision | Other options considered | Why |
|---|---|---|
| Project a newly generated frontal texture onto each sculpted face | Flat vertex colours, photographic cutouts | Bring brow, iris and skin detail into the orbiting view. Eyes remain fixed. |
| Add finer swept crown strands | Simulate individual hairs | Improve the outline while retaining the existing ponytail response. |
| Solve each lower robe on a 32 by 14 particle grid at 60 Hz | Delayed morphs, full garment simulation | Allow gravity and moving legs to deform the hem. Cache the solution at launch for scrubbing. |
| Widen the lens on narrow screens | Push camera farther back | Keep the follow camera inside the courtyard. |

Open Review.html for the complete result. The GLBs alone lack the viewer's texture shader and cloth solver. Both walks are unchanged. Waist pins, stretch, shear, bend constraints and leg capsules apply below the belt. Sleeves remain skinned. No self-collision or sword contact, facial capture, independent gaze or strand physics. Browser fitting only. No game changes.

Texture input was the approved Leads.png. Imagegen prompt follows.

Create a single wide rectangular game face texture atlas consisting of exactly TWO equally sized orthographic straight-on frontal close-up portraits side by side. Same two fictional adult Chinese wuxia heroes in the reference, man left woman right, realistic AAA skin pores, fine realistic eyebrows and beautiful detailed hazel brown eyes looking straight forward, closed mouth, reserved serious expression for him, soft smile for her, exact same facial identity as references. Equal height eyes, no head rotation. Flat diffuse even ambient light, seamless gray background. Hair pulled back exposing all forehead and temples. Crop tightly from just above hairline to just below chin, show ears. No other objects, text or props. Photographic realism.

## Lantern fitting · current review only

| Decision | Other options considered | Why |
|---|---|---|
| Swept crown, fine temple strands and three damped groups in the ponytail | Solid locks, simulating each hair | Break up the front outline and let the lengths follow captured head movement. |
| Stagger the glances and blinks | Synchronized blinking, fixed gaze | The two walkers can look toward each other at different times. Procedural texture effects are approved for this review only. |
| Simulate the four outer sleeves separately | Rigid cuffs, entire outfit in one simulation | Let the wide sleeves settle under gravity with the captured arms as anchors. |
| Flat crossed lapels, muted silk and small gold motifs | Rounded piping and solid colour | Follow the layered fabric in the supplied outdoor portraits. |

The two leads and their existing walks are retained. Use Review.html for the complete simulation. The GLBs alone omit the viewer's physics and materials. Sleeve distance constraints approximate fabric without full collision detection. Eyes are shaded on the face surface without independent eyeball geometry. Hair groups approximate inertia. No gameplay integration or Unreal test.

## Willow — isolated realism review
| Decision | Other options considered | Why |
|---|---|---|
| Rotating eye meshes with shader lid openings | Moving the atlas, fully rigged lids | Give the iris real depth while retaining the original face texture |
| Denser face contours and fine normal variation | Smooth skin, scanned head | Preserve identity and soften the plastic sheen |
| Finer swept strands close to the scalp | Thick tubes, a full strand groom | Reduce the ridged silhouette and vertex cost |
| Cache courtyard shadows and use 1× resolution | Dynamic character shadows at 1.45× | First pass ran at 6–9 fps and the eye whites looked too bright |
