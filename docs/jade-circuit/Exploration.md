# Courtyard exploration
| Decision | Other options considered | Why |
| --- | --- | --- |
| Separate the first-person courtyard from Yue Fen’s illustrated route | Replace the existing valley, launch an empty model viewer | Keep saves and all the original drawings accessible. |
| Three landmarks unlock the river signal | Free roaming only, combat with stand-ins | Movement has a purpose without adopting unapproved performances. |
| Keep click-to-travel and keyboard input | Direction pad, automatic path to the next person | Keep control over where to go. |
| Separate weather paintings and physical changes to the 3D scene | Filter one background | Make surfaces and illumination change with the weather. |
| Start Revised in rain | Dusk, remember last weather | Warm lamps and wet paving make the changes easiest to see. |
| One reflection pass follows the player through the gate | Render two mirrors, static reflection | Limits the second scene render to one per frame. The reflection changes at the gate. |
| Keep quest progress in memory | Save to the study journal | Replaying the ferry signal cannot change learning progress. Leaving 3D resets the quest. |

## Scope and checks

The original model supplies both daylight and relit presets. Revised loads its own mesh. Approved D remains a reference. Bellvine uses [four new paintings](Weather-art.md) beside dusk. The portable edition embeds both models for local use.

The landing and courtyard are walkable. Buildings across the water are scenery. Collision volumes approximate furniture and walls. Snow uses slope-based coverage. The ferry response is a light, without a ride. The player is a first-person camera. No characters, combat, facial capture or new motions were added. The illustrated mouth motion stays pending approved performances.

Verified the four stages and replay with keyboard and browser controls on Revised, switched original presets, and checked both paths in tests. No Unreal build, sustained Mac frame-rate measurement, touch device test or offline browser playthrough.
