# Crossing • Preview only
| Decision | Other options considered | Why |
|---|---|---|
| One 8.4 m crossing, stop at the moon gate | Rewind every stride, turn on the spot | Keep forward travel without inventing pivot mocap |
| Same distance with different step counts | Stretch both clips to one cadence | Maintain individual motion and keep both actors together |
| Two-bone contact correction on captured poses | Pin the hip, slide the entire actor | Keep the planted boot stationary while the pelvis moves |
| Compare at the same elapsed time | Normalize the two routes to the same length | Expose Pearl's reset and original speed difference |
| Damped 4.55 m camera with a 49° vertical field at desktop width | Tight hip follow, fixed spectator | See the path ahead and reduce bounce |
| Ease into the next two-foot support pose | Freeze in midair, source new stop takes | Both boots can land before travel pauses without replacing either capture |
| Additional simulated side panels | A single shared skirt, full garment reconstruction | Retain embroidered panels and allow some independent lag |
| Moving contact shade and a soft shadow on the paving | Second full shadow map | Keep the characters visually grounded while drawing four rigs |
| Optional weather on the revised side only | Change both views, replace dusk | Keep the source constant for comparison |
| Cap the pixel budget per layout | Native resolution, remove antialiasing | Keep hair edges readable and reduce frame cost |

## Evidence and limits

Browser at 1280 × 720, elapsed 8.24 s per pass. Swordsman and Sui Wen follow averaged 34.3 and 46.6 FPS in split view at 1078 × 361, and 58.5 and 56.0 FPS in single view at 1180 × 395. These are short separate runs including different warm-up conditions. A large uncapped canvas dipped to 23.1 FPS. No sustained thermal test or native Unreal test.

Run assess.mjs with the directory containing both revised GLBs. It checks two stride cycles with 240 samples per cycle. The pinned interval extends 17.5 percent of a cycle to either side of mid-stance. Peak ankle displacement in each contact window with correction off was 31.7 mm and 26.0 mm, and below 1 mm on both with correction. This is a same-stride ablation. It does not compare Pearl's original sole measurements or measure heel roll or uneven paving. Boot height assumes a level path. The original Pearl meshes and animations are bundled with the comparison. The comparison uses common viewport controls, lighting at dusk and inspection lenses, so these are not pixel-identical screenshots of Pearl.

No new recorded starts, stops, pivots or idle performances. Stop is a retiming and IK adjustment, and the pair holds a wide stance. The revised crossing blends a cycle from each CMU take. Cloth and hair are precomputed per gait, with an approximate separation constraint for the outer layer. No full cloth self-collision. Weather affects the scene and paving, without character reactions. No free steering, obstacle planning, interiors, NPC routines or replacement facial assets. Pearl remains unchanged.
