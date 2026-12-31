# Jade Circuit · First valley

The [latest visual review](D-lighting.md) updates Yue Fen, the courtyard, its lighting, and the geometry counts below. The rest of this page records the original first-valley handoff.

## Scope and existing approvals

1. Finish **Bellvine Hollow** in CS Mastery first. Yue Fen, Ren Zhi, Yu Chan and He Su belong to the existing illustrated game. Leave the Silk Archive artwork intact.
2. Prepare the **Unreal courtyard** separately. The swordsman and Sui Wen are alternate playable leads, with the tea-house keeper and a single rival. Retain D and D lighting, tall slim silhouettes, V1 and V2 close-ups for all, V3 memories, realistic movement, a straight jian, and physical weather reactions. Keep the movement, combat, dialogue and environment test stops.
3. Keep the approved ivory bamboo and celadon blossom canopies. Open automatically in rain or falling snow and let the player open or close either by hand. U1–U4 were rejected. A1–D3 remain timing references only. Other takes stay open. No change to character appearance or performance without review.

## Running design log

| Decision | Other options considered | Why |
| --- | --- | --- |
| Give each Bellvine trial a playable object and keep text entry and LeetCode available | A larger answer form, a multiple-choice quiz | The player can work with passes, bells and reeds in the scene and still practise the algorithm. |
| Link the three discoveries to an optional memory | Require all three before the story can finish, or leave them independent | Exploring pays off without stranding players who miss a glint. |
| Let a single action follow the route to a host and enter a trial from dialogue | Repeated step taps, teleportation, returning to the map between panels | Keep the walk through the painted scenery and reduce navigation. |
| Keep one history of both endings across replays | Overwrite the previous choice, make the player start from scratch to read a second ending | A different choice at the shrine can reveal new art without losing study progress. |
| Give the two endings different landscapes at first light | Reuse the same cover, add new character poses | The bell above the town and a bell leaving by boat show the consequence of each choice. |
| Make the second use of the pass a clue to a missing sister | Leave the duplicate as an unnamed fraud, add a new on-screen speaker | One mystery links the borrowed pass, ferry signal, names at the shrine and both choices. |
| Save on a correct result and offer the lesson in the journal | Require a separate confirmation, hide practice after the scene | Closing the reward or refreshing the page should preserve the result. |
| Keep Bellvine’s original dusk and offer day, night, rain and snow on the illustrated map | Replace the garden, change character performance, allow only dusk | Players can compare the atmosphere without committing to any new character animation. |
| Prepare an open moon gate and a short landing beyond it | A painted opening, a gate that changes levels | A player can eventually approach the water without adding another region. |
| Leave the center clear and put the tea service, willow and stall along the edges | Move the tree to the center, place stalls along the path | Preserve the approved sightline and room for a later duel. |
| Keep manual umbrella choice through rain changing to snow, reset at the next dry or wet boundary | Reopen at every weather change, keep overrides forever | A player who just closed the umbrella can finish the same storm undisturbed. This is a proposed control rule. |
| Compare an outward opening before the lift, pending review | Raise a closed umbrella overhead, use an arm-only capture | The hands and ribs are visible together, so it is easier to judge clearance from the face and sleeves. |
| Offer a portable game copy and an independent model check | Require a running server for every playtest, or wait for the Unreal installation | Bellvine can be reviewed now, and the 3D geometry can be inspected separately. |
| Use four fixed camera positions for the lighting study | One distant orbit, free flight | The entrances, kettle, willow and gate can be compared in the same framing through all conditions. |

## Performance review before building

- [U5 · outward opening, 0:52–0:56](https://www.youtube.com/watch?v=84mgptzNV0A&t=52s) and [the lift from the side, 1:07–1:12](https://www.youtube.com/watch?v=84mgptzNV0A&t=67s). Watch the robed performer on the right in the second segment. Two views of the same real paper umbrella in a [volumetric capture](https://guochch.github.io/TaoGS/). No approved skeletal clip.
- [U6 · open hold, 0:03–0:08](https://www.youtube.com/watch?v=d5wHLDIqN6c&t=3s). The lower left of the [InterCap](https://intercap.is.tue.mpg.de/) demonstration shows the performer and tracked rigid prop. It only establishes the hold.
- The [SJTU collection](https://github.com/sjtu-medialab/People-Ojbect-Interaction-Dataset) describes an open and close. I could not verify a playable close or game rights. No old take was reversed. Neither recording uses the approved custom canopies or demonstrates the jian handoff.

## Machine checks

The Mac reports M3, 8 CPU cores, 10 GPU cores, 16 GB unified memory, macOS 27.2.1, Xcode 27.3 and approximately 19 GiB available. Metal hardware is present. The compiler command failed and Xcode reported the Metal Toolchain uninstalled. No Unreal Editor or Epic Games Launcher appeared in the standard locations or Spotlight search. [Epic’s Mac requirements](https://dev.epicgames.com/documentation/en-us/unreal-engine/macos-development-requirements-for-unreal-engine?application_version=5.8) give 16 GB as minimum. The Mac is below [MetaHuman authoring recommendations](https://dev.epicgames.com/documentation/en-us/metahuman/metahuman-hardware-requirements-in-unreal-engine). Editor compatibility, disk budget and native performance remain unverified.

## Checklist and verification

| Request | Status | What I checked |
| --- | --- | --- |
| Play Bellvine in CS Mastery | Done locally | Walked to Ren Zhi, Yu Chan and He Su, entered trials from the conversations, tried wrong answers, corrected them and reached both endings. |
| Explore the map and keep progress | Done locally | Tried every weather control, all three discoveries, unlocked the optional memory, reloaded after a trial, saw both endings persist after reload, then replayed a typed trial. The journal stayed at three entries. |
| Preserve Silk and other valleys | Done for scope | No original paintings or outside stories changed. The suite checks route reachability across all six valleys. Only Bellvine got a full manual playthrough. |
| Usability on small displays | Partly done | Checked the desktop view, 375 px trial and ending views, and 320 px navigation in the Mac in-app browser. No physical phone or standalone Safari test. |
| Provide a portable copy | Done for export | The separate bundle mounted and entered Bellvine in a DOM test. The browser policy prevented direct local-file review. Play the production preview for the fully browser-tested flow. |
| Prepare the 3D town courtyard | Done for preparation | The same modeled layout exports to a GLB and a USDZ. The GLB geometry checks covered 121,374 triangles, 10 meshes, 3 embedded textures, a central area and a route through the gate. Apple's USD validator passed and usdrecord rendered the layout on this Mac. |
| Umbrella behavior | Partly done | Compiled and ran the standalone C++ policy with Apple clang. Verified automatic rain and snow, manual control, wet continuity, returning to Auto, clearing weather, next storm, and separate owners. No in-game input binding, umbrella rig or character motion. |
| Verify the Unreal build, final D look, animation and performance | Not done | The engine and Metal compiler are unavailable. The editor script passed a Python syntax check. No actual Interchange import, Unreal plugin build, cooked collision, MetaHuman or frame-time test. No substitute actors. |

### Scope and assumptions

- The playable request refers to the existing illustrated Bellvine in the CS Mastery web app. The separate Swift project, public site and installed apps were left alone. The CS Mastery game retains its existing illustrated characters. The Unreal project contains no sprites or substitute people.
- The browser's sky changes are visual effects over the same painting. Physical weather reactions and umbrella gestures remain pending approval in the separate 3D project. The storm reset rule can change without selecting a new gesture.
- The 3D study uses the same mesh recipe as the GLB. I compared the generated vertex positions to the GLB byte for byte. Its simulated lighting, rain streaks and snow are visual comparisons only. Static checks and control tests passed. Browser WebGL rendering of the study was not verified. The native USD render is a separate geometry check.
- Saves are local to the current browser and origin. An offline copy and the running preview do not share progress. In browsers that restrict storage for local files, the session still works and can lose progress on reload.
- Neither the target frame rate nor the proposed controls authorize movement. U5 and U6 still need review. A continuous closing take and a licensed rig-specific opening are missing.

### Checks and failed attempts

The production build, scoped ESLint check, all 58 Vitest tests and whitespace check passed. The build warned about large bundles and old Browserslist data. The PWA precache is about 54 MiB for the whole app. The local development server, the Xcode component check and the native USD renderer initially hit sandbox restrictions. Each succeeded with authorized access. The USD renderer warned about the empty dome texture. Its output was inspected for geometry only. No editor, toolchain, media pack or additional dependency was installed.

The [two new epilogue illustrations and exact prompts](Ending-art.md) are recorded separately.

**Weakest part** — The gate clearance test samples geometry. It cannot prove a clothed MetaHuman carrying a real umbrella will fit, animate smoothly or reach the target frame rate. Check the approved walk and turn with one lead at a time on an actual Mac build before adding combat.

