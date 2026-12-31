# Jade Circuit · Umbrella review

**Pre-build review only.** No capture is approved for game use. All 15 earlier takes are timing references. New and unreviewed takes stay open. This record supersedes the blank controls in the previous review.

## Direction retained

The playable characters are the swordsman and Sui Wen as alternate leads. The tea-house keeper and rival retain their roles. Keep the tall, slim silhouettes, distinct faces, original straight jian and one town courtyard with D lighting. M1–M3 and S1–S3 remain realistic movement goals. Every character gets configurable V1 dimensional and V2 painted-silk close-ups, with V3 ink for memories. Preserve the existing Silk Archive. Physical weather reactions remain in scope. Umbrellas are welcome in rain and cold.

## Your previous review

| Motion | Status |
| --- | --- |
| [A1 · Swordsman · walk](https://www.youtube.com/watch?v=Q60ZULm-QWI&t=197s) | Timing reference only |
| [A2 · Sui Wen · walk](https://www.youtube.com/watch?v=Q60ZULm-QWI&t=106s) | Timing reference only |
| [A3 · Swordsman · run](https://www.youtube.com/watch?v=Q60ZULm-QWI&t=280s) | Timing reference only |
| [A4 · Sui Wen · run](https://www.youtube.com/watch?v=Q60ZULm-QWI&t=188s) | Timing reference only |
| [A5 · Swordsman · stop and pivot](https://www.youtube.com/watch?v=Q60ZULm-QWI&t=221s) | Timing reference only |
| [A6 · Sui Wen · stop and pivot](https://www.youtube.com/watch?v=Q60ZULm-QWI&t=131s) | Timing reference only |
| [B1 · Low pivot](https://www.youtube.com/watch?v=Q60ZULm-QWI&t=315s) | Timing reference only |
| [B2 · Side dodge and recovery](https://www.youtube.com/watch?v=bNu9ykjhI4w&t=7s) | Timing reference only |
| [C1 · Guard and response](https://www.youtube.com/watch?v=RZiIlw-fce4&t=59s) | Timing reference only |
| [C2 · Middle thrust · take 005](https://www.youtube.com/watch?v=kFVAox4ckzM&t=24s) | Timing reference only |
| [C3 · Left horizontal slash · take 008](https://www.youtube.com/watch?v=kFVAox4ckzM&t=38s) | Timing reference only |
| [C4 · Wushu turn · capture studio](https://www.youtube.com/watch?v=TDTB1BVONpY&t=88s) | Timing reference only |
| [D1 · Raised forearm against weather](https://www.youtube.com/watch?v=_TBpOsiAN0g&t=23s) | Timing reference only |
| [D2 · Brief shiver](https://www.youtube.com/watch?v=8_aBZekLguU&t=49s) | Timing reference only |
| [D3 · Held shiver](https://www.youtube.com/watch?v=8_aBZekLguU&t=43s) | Timing reference only |

## Design decision log

| Proposal | Other options considered | Why |
| --- | --- | --- |
| Compare an ivory bamboo canopy with a celadon blossom canopy | Both plain ivory, matching red silk | Each design picks up a detail from the approved costume. The pair is a proposal. |
| Show rain on the rim and snow on the canopy | Keep adding snow to covered hair, keep the whole outfit dry | A covered face, exposed hems and a wet canopy tell the player where the shelter ends. |
| Propose a left-hand carry with the jian sheathed | Carry on the sword side, use a fixed hand pose | It leaves the right hand free in the concept. The recorded takes still need a grip check. |
| Suggest closing and stowing before drawing | Fight under the open canopy, make it vanish instantly | It keeps the blade and both hands visible. Combat entry needs a separate captured transition. |
| Put two angles of each recording together | One angle, a still contact sheet | The front reveals hand placement while the side shows the reach. |

## Assumptions that need review

- Rain and falling snow are the two illustrated conditions. Dry cold is separate. If you want an umbrella open on dry winter days too, the weather trigger changes.
- The concept shows alternate leads separately. It does not commit either actor to the depicted hand, stance, outfit detail or prop design.
- A single right-hand sword draw is a visual hypothesis. A left-handed fighter or a different sword carry changes the grip and clearance checks. No umbrella transition will be added without review.

## New umbrella takes · all unreviewed

[Open the review](Review.html) or [watch the silent reel](Umbrella-captures.mp4). [View the concept](Under-the-eaves.png).

| ID | CMU take | Reel start | What to inspect |
| --- | --- | --- | --- |
| U1 | 62_14 | 0.00 s | First opening, hand placement |
| U2 | 62_15 | 5.58 s | Second opening, raised hand near the head |
| U3 | 62_16 | 11.16 s | Closing and lowering the arms |
| U4 | 62_17 | 16.32 s | Opening and closing in one performance |

The [KIT record of CMU subject 62](https://motion-database.humanoids.kit.edu/details/motions/1065/?listpage=2) identifies the original Vicon motions at 60 Hz. The [KIT FAQ](https://motion-database.humanoids.kit.edu/faq/) explains that the CMU subset does not track objects. The umbrella is consequently absent. This is a review of arm paths and posture. Grip, ribs, fabric, weather, walking, stowing and drawing a sword together are unverified.

**Credits and limitations.** The underlying data came from the CMU Graphics Lab Motion Capture Database, funded by NSF EIA-0196217. The reel pairs the original side and front [preview renders by Shriinivas](https://github.com/Shriinivas/cmubvh/tree/main/Sequence-060-075/62) using [cgspeed conversions](https://github.com/Shriinivas/cmubvh). They use generic preview models. I kept the GIF previews’ timing, approximately 12 frames per second, and added labels. The small reference images limit sharpness. The reel cannot establish real-time animation smoothness or hand contact. The [AI-generated concept](Under-the-eaves.png) illustrates a visual proposal for the two approved leads. It is not in-engine footage.

## Checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| Retain your previous approvals and reference-only ratings | Done | The full list is recorded above. None of A1–D3 is an implementation candidate. |
| Present umbrella options and actual captures before implementation | Done for review | The concept and four front and side examples are included. None is selected. |
| Verify review media on Mac | Done for the reel | Apple ImageIO decoded all 536 original GIF frames across eight previews. AVFoundation decoded the exported 1280 × 720 H.264 reel, 268 paired frames over 22.33 seconds, with no audio. I inspected frames from all four sections. |
| Validate props, Mac compatibility and mocap in Unreal | Partly done | Only the review files were tested. The previous storage and Metal toolchain questions remain open. The original motion data, licenses, prop, grip, transitions, Apple Silicon packaging and frame rate require checks. |
| Build stages | Not done | Waiting for approved performances. Movement, combat, dialogue and environment still have separate test stops. |

**Review controls.** I verified the embedded media matches the exported files byte for byte. A DOM test checked all cue positions, six blank selectors, reset, selection summaries and both copy paths with simulated media and clipboard calls. I have not tested the HTML controls in Safari. The separate MP4 is available for native playback.

The sandbox could not access the native video codec. Encoding and verification succeeded outside it. No Unreal project, app changes, software installations, hand-authored poses, or new game assets were made. Source previews are included only for review.

**Weakest part** — No take shows carrying the open umbrella through the courtyard and then freeing the sword hand. The next useful evidence is a continuous captured walk, stop, close and stow sequence with a visible prop. The straight-jian performance remains open too.
