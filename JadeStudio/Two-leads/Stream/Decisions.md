# Stage 8 · Stream
| Decision | Other options considered | Why |
| --- | --- | --- |
| Same assets, shading, samples and pixel budget | Dynamic resolution, mesh reduction | Keep the visual comparison fair |
| Sequential performance runs plus synchronized split review | Time both halves together | Separate the cost of rendering two views from gameplay |
| Report real frame intervals, including slow ones | Average only | Show stutters and sustained throughput separately |
| Leave playback uncapped | Lock every other display refresh | Preserve responsiveness and expose headroom above 30 fps |
| Upload only moving vertex ranges | Replace detailed assets with cheaper ones | Keep every vertex and skip static data |
| Use dusk with both residents outside | Rain or snow with residents sheltered | Include all four moving characters for the full timed route |

The benchmark runs each camera separately after a two-second warm-up. The baseline uses Hearth's original position updates and both controllers in the comparison harness. Both paths use the same lower-frequency status labels. Each 60-second test repeats a 12-second route. Frame intervals use animation callback timestamps. The lowest second is the minimum rate in full non-overlapping windows of at least one second. This measures browser rendering cadence, not physical display presentation. Frames above 34 ms are counted separately.

The position buffers for a lead pair total 3,132,516 bytes. Stream updates 1,478,340 bytes after initial upload. This is a 52.8% reduction in position traffic only. The parity test compares 12 samples per route, across both rigs, two lead choices and three weather settings. It checks the motion layer and unchanged middle range, not final screen pixels.

## Apple M3 · 16 GiB · 1203 × 396 browser canvas · dusk
| Version | Seconds per camera | Swordsman average / minimum window | Sui Wen average / minimum window |
| --- | --- | --- | --- |
| Hearth baseline | 12 | 46.4 / 39.3 | 44.4 / 37.0 |
| Packed motion | 60 | 42.8 / 3.8 | 53.9 / 43.3 |
| Cached hair weights | 60 | 56.5 / 41.4 | 50.7 / 0.7 |
| Packed cloth storage | 60 | 50.4 / 6.5 | 56.8 / 45.0 |

Final swordsman p95 33.4 ms, peak callback 1098.4 ms, worst gap 1146 ms, 101 of 3024 above 34 ms. Sui Wen p95 32.3 ms, peak callback 144.2 ms, worst gap 149.9 ms, 20 of 3408 above 34 ms. The callback measurement includes any time the browser spent suspended inside the callback. Cause unresolved. Split samples in the second iteration were 37.9 and 35 fps. These are spot readings. No sustained indoor, precipitation, Retina or Unreal run. The final cached cloth and hair checks matched Hearth at 96 layer samples. Run check-cloth.mjs from this repository so it can import the original Hearth solver.
