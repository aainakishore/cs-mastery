# Riverlight · review decisions
| Decision | Other options considered | Why |
| --- | --- | --- |
| A floating lantern quest across the existing court | More rooms, combat | Give the player a destination with existing approved movement |
| Layered mountain silhouettes and warm lights | Stronger screen tint, static background | Preserve parallax as the camera moves |
| Dynamic cast shadows on the revised side | Painted contact shadows only | Ground all four actors under the same directional light |
| Slightly wider camera and lower angle outdoors | Keep the tight Stream framing | Show the approach to the gate and both walkers |
| Directional companion glances using the preview gaze system | Fixed sideways glance | Follow the other lead’s relative position |
| Dusk fireflies and amber lamp halos | Full-screen glow | Keep the light localized around the lanterns |

## Verification
The first shader pass patched shared materials twice. A material registry fixed missing buildings. The initial dark ridge obscured the distant town, so the revised layers use atmospheric fog. Browser walkthrough completed both conversations and release. Both lead starts passed the straight approach and quest order test. The quest resets on page reload. House travel uses separate sets. NPCs still use recolored lead rigs. No new body captures, face rigs or Unreal assets were added.

M3 with 16 GiB, browser at 1203 × 439, dusk, 60 seconds per camera repeating the route. Swordsman 41.6 fps average, 33.0 minimum one-second window, 83.4 ms worst. Sui Wen 41.8, 32.9 and 83.3 ms respectively. Both p95 intervals were 34.3 ms. Split comparison showed 28.1 fps in one spot check. These results do not establish sustained performance during free exploration, other weather, or longer thermal tests.
