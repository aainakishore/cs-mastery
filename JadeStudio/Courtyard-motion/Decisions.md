# Bellvine · Third-person review, before implementation

| Decision proposed | Other options considered | Why |
|---|---|---|
| Switch first and third person in place | Replace first person, separate saves | Keep the existing quest and camera available. |
| Let the other lead follow a daily routine | Always follow the player, disappear | Players can meet Sui Wen or the swordsman in the courtyard. |
| Connect the tea room and a home to the courtyard | Teleport from a menu, outdoor conversations only | Players can follow someone through a real doorway and talk with E. |
| Move routines under cover in rain and indoors in snow | Leave everyone outside, despawn them | Keep people findable and avoid unapproved umbrella motion. |
| Test a paired seated encounter before dialogue | Two unrelated idle loops | Judge whether the listener responds at a believable moment. |

Assume both leads should be present together. If you prefer a travelling companion, the off-duty lead would follow you instead. No casting, animation or building changes yet. A1–D3 remain timing only and U1–U4 remain rejected. No new umbrella capture with visible prop. Existing lip motion stays unchanged.

## Take sources

- T1 · [07_01 Walk I](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-001-009/07)
- T2 · [08_04 Walk II](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-001-009/08)
- T3 · [35_17 Jog](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-035-039/35)
- T4 · [75_17 Take a seat](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-060-075/75)
- T5 · [62_08 Hammering](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-060-075/62)
- T6 · [62_12 Drinking](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-060-075/62)
- T7 · [18_12 Join a friend](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-015-019/18) and [19_12](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-015-019/19)
- T8 · [18_08 Conversation](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-015-019/18) and [19_08](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-015-019/19)

[CMU dataset previews](https://github.com/Shriinivas/cmubvh) by Shriinivas, BVH conversions by cgspeed. Data from the CMU Graphics Lab Motion Capture Database funded by NSF EIA-0196217. Silent review proxies only. The 16 previews contain 647 paired frames over 53.89 s. Native Mac decoding passed. No asset import, facial capture, garment, grip, camera collision or performance test. The generic rigs and missing props are the main limitation.

## Superseding review outcome

T1 Walk I, T2 Walk II, T3 Jog, T4 Take a seat, T5 Hammering, T6 Drinking, T7 Join a friend and T8 Conversation are all marked **Replace**. None may be used for either preview or gameplay. The next movement review requires both approved leads together on Revised, once following the swordsman and once following Sui Wen.
