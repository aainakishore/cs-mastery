# Jade rig review
| Decision | Other options considered | Why |
| --- | --- | --- |
| Regenerate skinned GLBs from the source generator | Shader-only edits, unrelated stock models | Preserve proportions, existing captures and garment simulations |
| Keep the original 21 capture channels and add controls for hands and faces | Retarget onto an unrelated skeleton | Preserve the walks without inventing finger or dialogue performances |
| Station-to-station work and interactive props | Unapproved mime or looping gesture clips | Give the keepers a visible routine using existing capture |
| Individual lid margins, globe pivots and finger chains | Texture-only features, rigid hands | Allow separate deformation and future captured performances |
| Blossom sprays, jade clasp and sewn lapel edges | Identical crown and standalone thread strips | Reinforce the approved identities and avoid floating stitches |
| Short tied hair and different lower face proportions for residents | Lead silhouettes with new colors | Make keepers easier to identify while retaining compatible walk rigs |
| Counter separates visitors from keeper | Shared walking aisle | Prevent overlaps and keep workstations accessible |

## Scope and verification
The leads share the previous base body and the approved atlas. New facial grids contain 41,650 vertices each. Both rigs have 21 capture channels for body rotations, 30 finger controls and 15 facial controls. Each has 60 directly weighted joints, two shoulder parents, two toe endpoints, and two eye pivots carrying globe meshes. New jaw, lip and finger controls stay in bind pose until captured performances are available. Blinks and gaze are procedural for review only. Skinned lid edges still use shader aperture masking. Hair remains grouped. Neck and face are separate surfaces.

The portable GLBs include the face atlas and walk. The browser uses separate runtime assets with custom shading, IK and secondary simulation. The portable checks verify image bytes, joints and skinning without decoding the material. No Unreal or independent DCC settings have been tested. House variants use the existing resident skeletons. Work is represented by station walks, changing lights and tea steam, with text interactions. No captured pouring, lighting or speaking. No new sustained performance claim.
