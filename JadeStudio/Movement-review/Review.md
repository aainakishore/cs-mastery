# Jade Circuit · Courtyard | Stage 0.5

**Pre-build review.** You approved the three characters, the town courtyard and D with D lighting. D means the realistic fourth panel of the original [comparison](Stage-0/Style-comparison.png). The tall, slim silhouette, individual faces and original Silk Archive artwork stay intact. Further choices about appearance and movement need your approval. This review makes no game changes.

Open [the illustrated review](Review.html) to compare options. The local pictures are still concepts. The linked videos show reference performances on their own actors or sample rigs. None is a preview of our MetaHuman running on this Mac.

## Decision log

| Decision | Other options considered | Why |
| --- | --- | --- |
| Propose a composed walk near the keeper, a flowing run in open space and a low pivot during duels | Upright movement throughout, constant sprint, deep evasive stance throughout | The hero keeps his full height when talking and has room to extend his stride between landmarks. |
| Compare a patient guard, a direct thrust and a turning cut separately | Pick a whole combat pack from its trailer, mix all three by default | You can choose the timing of a fight independently of the walk. |
| Suggest a guest later, with Sui Wen as one candidate | Add a permanent fourth actor, provide a second playable lead, stay with three | The keeper, rival and player fill the three original roles. A guest can connect the story to Silk while we measure the cost of three people. |
| Show wet hair and darkened cloth, then snow on exposed hair and shoulders | Airborne effects alone, outfit changes, new reactions | Conditions stay visible in close-up without changing the approved silhouette. Captured physical reactions require a separate choice. |
| Compare the same Sui Wen close-up in dimensional light, painted silk and ink | Change the whole valley, compare unrelated faces, keep D everywhere | The hair ornament, gaze and composition make the treatment easier to compare. The original remains untouched. |
| Propose 720p at 30 fps for the first measured run | Native display resolution, 60 fps from the start | A modest first test leaves room to check face quality, foot placement and frame pacing. Increase resolution if the data supports it. |
| Test optimized, fully rigged characters with precomputed indirect lighting and limited moving shadows | Cinematic assemblies, fully dynamic lighting, lowering all character detail at once | Isolate the expensive parts while protecting the approved faces, hair and lighting. Any visible change comes back for review. |

## Reference reel

- [Town approach · 58m26s](https://www.youtube.com/watch?v=qKqjLbbbcnc&t=3506s) and [duel · 1m31s](https://www.youtube.com/watch?v=A9AmBHQuVOY&t=91s) show two different tempos from your references.
- [Sword carry · 0m08s](https://www.youtube.com/watch?v=RZiIlw-fce4&t=8s), [Epic travel · 0m03s](https://www.youtube.com/watch?v=4ag7fSlEeKA&t=3s), [straight-sword footwork · 0m53s](https://www.youtube.com/watch?v=yjWkQTBbLms&t=53s). Look at heel contact, how far the chest leans, and when the weight settles.
- [Sword swings · 1m01s](https://www.youtube.com/watch?v=RZiIlw-fce4&t=61s), [steps · 2m45s](https://www.youtube.com/watch?v=RZiIlw-fce4&t=165s) and [wushu capture · 1m25s](https://www.youtube.com/watch?v=TDTB1BVONpY&t=85s). The [short-sword example](https://www.fab.com/listings/73b3a9b7-bff1-4bf4-bbd7-d42bea7c97ee) and [wushu selection including saber](https://www.fab.com/listings/905f3530-40b0-4bee-b44d-2cdeafadae2b) show different weapons. The competition recording only illustrates technique. I did not select, license, download or retarget any jian clip.
- A final clip review needs continuous footage of starts, stops, both turns, returns to idle, the sword hand, foot contact and the head in profile. I would reject gliding feet, snapping transitions and a loose grip. Review exact source clips before building. A separate approval of performance on the real rig comes at the Stage 1 stop.

## Mac checks

| Check | Observed | Consequence |
| --- | --- | --- |
| Local system | MacBook Air, Apple M3, 8 CPU and 10 GPU cores, 16 GB unified memory, 2560 × 1664 display | [UE 5.8 Mac guidance](https://dev.epicgames.com/documentation/en-us/unreal-engine/macos-development-requirements-for-unreal-engine?application_version=5.8) lists 16 GB minimum and 32 GB recommended. 1280 × 720 draws about 22% of the native pixels. That ratio cannot predict frame rate. |
| Toolchain | macOS 27.2.1 and Xcode 27.3. `xcodebuild -showComponent MetalToolchain` reported uninstalled. `xcrun --sdk macosx metal --version` failed because the compiler component is missing. | Resolve the missing component and verify Metal compilation plus this Xcode and editor pairing before any project work. |
| Storage and installation | `df -h` reported about 20 GiB free. The standard install paths and Spotlight did not locate Unreal Editor, the Epic Games Launcher or MetaHuman Creator. | Use the [launcher's component estimate](https://dev.epicgames.com/documentation/en-us/unreal-engine/install-unreal-engine) for the selected engine, then budget for assets, shaders, caches, packaging and macOS swap. Capacity is unconfirmed. No space has been freed or software installed. |
| Memory | A point-in-time sample showed about 2.55 GiB of swap in use before running any editor. | This is a baseline observation only. Measure changes and memory pressure during a repeatable run. |
| MetaHuman | [Epic recommends](https://dev.epicgames.com/documentation/en-us/metahuman/metahuman-hardware-requirements-in-unreal-engine) 16 high-performance CPU cores, 32 GB of memory and an M2 Ultra-class GPU for creation and animation. Assembly can exceed 32 GB. | This Air falls below that authoring guidance. An already assembled [UE Optimized character](https://dev.epicgames.com/documentation/metahuman/assembly?application_version=5.8) merits a separate playback test. If preparing the approved look requires a larger Mac, ask before moving any work. |
| Capture | [MetaHuman 5.8](https://www.metahuman.com/news/metahuman-5-8-is-now-available) adds Mac facial workflows. Its experimental markerless body capture plugin is Windows-only. | Evaluate existing recorded body motion and prepared facial performances. [Epic's sample](https://www.unrealengine.com/tech-blog/download-the-latest-game-animation-sample-project-now-updated-for-ue-5-8?lang=en-US) and [MetaHuman retargeting guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/adding-a-metahuman-to-the-game-animation-sample-project-in-unreal-engine?application_version=5.7) document an approach. Exact clip provenance, license, Mac plugin dependencies, import, retargeting and native Mac packaging remain open. |

## Proposed performance test after approval

1. Verify disk budget, Xcode, compiler, engine, native Apple Silicon plugins and the selected asset versions. Keep any unverified purchase or install on hold. Check a licensed captured clip on the approved rig before committing to a set.
2. Measure a packaged Mac build with the editor closed and power connected. Start at 1280 × 720, 30 fps. Record [frame, game thread and GPU time](https://dev.epicgames.com/documentation/unreal-engine/stat-commands-in-unreal-engine?application_version=5.8), slow frames, hitches, memory pressure and swap growth. Log cold start separately from repeat play. A 30 fps frame has 33.3 ms. Compare a 15-minute loop with its first minute to detect sustained slowdown.
3. Add cost only in the approved stage. First measure one moving character. Next add the rival, then all three with a dialogue close-up. Finally cycle four weather presets and repeat the rainy duel. Check changing direction, cloth and hair against the approved art. If the frame budget is missed, inspect shadows and reflections first. Get approval before visible [detail changes](https://dev.epicgames.com/documentation/en-us/metahuman/lodsync-component-for-unreal-engine).
4. Test [precomputed lighting scenarios](https://dev.epicgames.com/documentation/unreal-engine/using-precomputed-lighting-scenarios-in-unreal-engine?application_version=5.8), one active at a time, with moving character shadows and small local weather effects. Check warm windows, wet stone, droplets, snow buildup and the boundary under the tea-house awning. Compare against D before accepting a cost reduction. Only test a fourth simultaneous actor if requested and the three-person test leaves enough headroom.

## Assumptions and shortcuts

- I read “one more” as a possible new role. If you meant an alternate playable hero, only one lead would be loaded at a time and both rigs would need motion checks.
- I read rain and snow as affecting all exposed people. A change of gait, shiver or hand wiping a face requires another captured performance and approval.
- The four conditions are presets. Independent time and weather controls add combinations to profile.
- I treated hand-drawn art as a possible look for later close-ups. If you want a whole valley rendered in ink, that needs its own 3D look review. The existing game images are references only.
- AI-generated stills simplify cloth, grips, light and facial detail. No animation, rig, game character, Unreal frame, benchmark or replacement artwork was created for the game. No sprites, stand-in actors, coded gestures or coded facial motion were used.

## Checklist and stops

| Requirement | Status | Proof or next test |
| --- | --- | --- |
| Keep the agreed cast, courtyard, D and D lighting | Done for review | Your approval is recorded above. The original comparison and courtyard are included. |
| Show movement choices and earlier artwork | Done | [Footwork](Footwork.png), [sword](Sword.png), [weather](Weather-on-cloth.png), [the three together](Courtyard-in-weather.png), [Sui Wen](Sui-Wen.png), old covers and linked footage. |
| Verify the Mac and each asset | Partly done | Hardware and compiler checked. No native import, live MetaHuman or packaged game test. |
| Select real motion and extra cast | Not done | Pending your review. The sheet collects preferences, with no defaults. |
| Stage 1 · movement | Not done | Walk, run, turn, stop and inspect contact and tracking. Stop for your test. |
| Stage 2 · combat | Not done | One opponent. Test spacing, grip, contact and recovery. Stop for your test. |
| Stage 3 · faces and dialogue | Not done | One speaker. Check seated or standing performance, eyes, lips, head and transitions. Stop for your test. |
| Stage 4 · environment | Not done | One explorable courtyard. Check all four conditions, shelter and interaction. Stop for your test. |

**Review file checks** — I checked all 19 image links and compared the included Stage 0 and archive files byte for byte to the originals. The local DOM test exercised all 21 choices, selecting more than one movement, clearing the review, typing a note, the simulated clipboard and the manual copy fallback. Browser-specific clipboard permissions and the final layout in Safari remain untested.

**Weakest part** — No measured performance or retargeted jian clip on the approved character. The first meaningful proof is a sustained native Mac run with that rig. A video of someone else's setup cannot answer that question.
