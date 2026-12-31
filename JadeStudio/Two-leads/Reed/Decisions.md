# Reed · review only
| Decision | Other options considered | Why |
|---|---|---|
| Dark brown irises, smaller glances, curved lid margins | Larger pupils alone, fixed gaze | Reduce the startled look while keeping the glance visible |
| Narrower shaded neck with a raised crossing collar | Hiding the neck with a scarf | Keep the costume and reduce the exposed seam |
| Softer hairline and fine directional highlights | A solid cap, dense strand simulation | Break up the edge without adding thousands of individual hairs |
| Reuse rest normals on deforming fabric | Recompute the entire body each frame | Avoid redundant face and hair work at the cost of less accurate fold lighting |
| Limit render width, keep antialiasing and cached shadows, remove seven local lights | Full-resolution dynamic lighting | Keep fine edges readable above 30 FPS, with less lantern spill |
| Isolate the selected actor in portrait mode | Render both in every shot | Save work outside the facial review |

Final in-app browser benchmark at 1094 × 459, 45 warm-up frames then 150 intervals per camera. Swordsman follow 58.1, Sui Wen follow 59.6, portraits 60.0 each. Short averages only. Discarded a run with a viewport change. No Unreal or sustained testing. Lids remain procedural. A smaller eye sphere fixed visible iris leakage during the inspected blink.
