# Jade Circuit · Town courtyard

This is an **Unreal Engine 5.8 staging project**. The source art and editor import script are here. The level has not been imported, compiled or run. No binary .umap, rig, placeholder person, selected take or packaged game is included.

## Cast and target

[The two leads](References/Leads.png) are the [swordsman](References/Swordsman.png) in the dark bamboo robe and [Sui Wen](References/Sui-Wen.png) in peach and celadon. Both are intended player choices. The [tea-house keeper and rival](References/Keeper-and-rival.png) are supporting roles. The woman holding a bell is Yue Fen, who belongs to the separate illustrated Bellvine Hollow. These images stay outside Content. They are visual references only.

The [approved D study](References/Approved-D.png) sets the composition and rainy dusk lighting. V1 and V2 should stay selectable for every character, with V3 for memories. Keep the straight jian, both canopies, and the existing approval stops. No performance or rig is approved here.

## Art and scale

[Courtyard.glb](Art/Courtyard.glb) contains 10 meshes at a common origin, 42 materials, 8 embedded textures and 256,924 triangles. The paving is 17 m across. From the south entrance the tea house is left, the willow and wicker stall right, and an open circular gate leads to a railed landing. Beyond that, the water, distant town and hills provide the view. They are outside the playable area.

The generator uses metres, with +X toward the willow, +Y upward and −Z toward the river. It keeps the court center near the origin. The staging script checks for a 1,700 cm floor and derives the imported basis from the landing and tea-house bounds. It requests per-triangle collision for the walkable and solid pieces. Actual collision cooking and contact need editor verification.

The rainy version uses eight maps including original weathered lime and slate surfaces, a paving normal and roughness pattern, and ripples. The [dusk settings](Art/Dusk.json) position the entry camera, cool rim, fill and mist tints, and seven paper lanterns. The staging script places these in the editor. Inspect the camera named **D · South approach**. The editor viewport may use its own field of view. The GLB contains the geometry and materials. The preset lights live in the staging script.

The offline renderer reads the exported triangles and textures. It computes occlusion, reflected rays, atmospheric scattering approximations, rain streaks and a soft glow in software. Those effects describe the target. Unreal uses its own sky, lights, fog and screen-space reflections. Falling rain has no Unreal particle system yet. The portable USD review has a separate sky for Apple’s renderer and simplified materials, with no dynamic weather. It can open with a distant view in viewers that ignore the Entry camera. The tea house has no interior, roofs repeat and fine foliage still has flat facets.

## Editor staging after setup

1. Verify engine component sizes, Metal compilation, the Xcode and UE combination, free space including caches, and the Mac versions of every selected plugin. The current Mac lacks the editor and Metal compiler. The engine settings stage a 1280 × 720 window and 30 fps target. Neither is a performance result.
2. In a fresh working copy open JadeCourtyard.uproject with 5.8. Leave Jade Weather disabled for the art check. Save any open work. In the editor run [stage_courtyard.py](Content/Python/stage_courtyard.py) via the Python script command. It only runs when explicitly invoked. It checks for unsaved work and existing courtyard assets and stops on a conflicting destination. An interrupted import can leave partial assets. Retain that copy for diagnosis and use a clean copy to retry.
3. Inspect /Game/JadeCourt/TownCourtyard. The script uses [Interchange](https://dev.epicgames.com/documentation/en-us/unreal-engine/importing-assets-using-interchange-in-unreal-engine) for the GLB, [EditorActorSubsystem](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/EditorActorSubsystem) for placement and [LevelEditorSubsystem](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/LevelEditorSubsystem) for level creation. Confirm ten meshes, textures, two-sided materials and height. Compare the [camera](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/CameraComponent), [mist](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/ExponentialHeightFogComponent), [lantern radii](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/PointLightComponent) and [sky fill](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/SkyLightComponent) against the dusk study. Check the gate opening and the full landing rail. If mesh names differ, inspect the import log before changing the mapping.
4. The approval stop is still before Stage 1. The editor check must not introduce a default character or treat the Player Start marker as a finished lead. Test on each approved MetaHuman with an approved recording, then stop for the user's movement playtest. Combat, dialogue and environment follow with their own stops.

## Umbrella controls

The optional [JadeWeather](Plugins/JadeWeather) source plugin depends only on Core, CoreUObject and Engine. Leave it off until a Mac engine build is available. Its component takes SetSky, SetUmbrellaOpen and ResumeAutomatic commands. A single OnWeatherChanged event reports the sky, requested canopy state and whether the player has control. Consumers should check the requested state before playing a transition. Neither a different sky with the same umbrella state nor a change of control mode requires repeating an opening.

Keep one instance per player. Rain and falling snow form a single wet period. A manual choice lasts until the weather crosses the wet/dry boundary or the player selects Auto. The rule is a proposal. Do not bind body or prop animation until an approved, licensed performance has been reviewed with a real umbrella and the chosen rig. There is no simulated gesture or assumed sword-hand action here.

## Repeatable checks

From this directory the following local commands validate the shipped geometry and standalone input policy. Node 24 and Apple clang were used. The geometry test samples points on the mesh. It cannot predict Unreal collision behavior.

```sh
node Tests/court.mjs
clang++ -std=c++20 -Wall -Wextra -Werror Tests/weather.cpp -o /private/tmp/jade-weather-check
/private/tmp/jade-weather-check
```

To regenerate the GLB and an optional USD preview from the same mesh definitions, use a working copy. The generator writes Art/Courtyard.glb.

```sh
mkdir -p /private/tmp/jade-court-review
node Tools/court.mjs /private/tmp/jade-court-review
cd /private/tmp/jade-court-review
usdcat Review.usda -o Courtyard.usdc
usdzip --checkCompliance Courtyard.usdz Courtyard.usdc Lime.png Bluestone.png Stone.png Wood.png Cloth.png Dome.png
usdchecker Courtyard.usdz
usdrecord --camera Entry --disableCameraLight -w 1100 Review.usda Entry.png
```

To render the same lighting studies from the project directory, use the following commands. The first number sets width and the second sets samples per pixel. The optional before and relit commands expect the original Before.glb from the review folder next to the project.

```sh
node Tools/proof.mjs Art/Courtyard.glb Dusk.png dusk 1600 40
node Tools/proof.mjs Art/Courtyard.glb Landing.png gate 1104 18
node Tools/proof.mjs Art/Courtyard.glb Tea-house.png table 1104 16
node Tools/proof.mjs ../Before.glb Before.png before 1600 18
node Tools/proof.mjs ../Before.glb Relit.png relit 1312 16
```

A successful Apple USD check establishes that the model can be parsed. Native editor import, shader compilation, performance, character fit and GPU lighting must still be measured. Inspect frame times, memory pressure and swap for a 15-minute run of the packaged application with the editor closed before promising smooth play on 16 GB.
