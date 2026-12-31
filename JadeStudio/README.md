# Jade Circuit studio

Run from the repository root with Node 22.12+ and npm.

```sh
npm ci
node docs/jade-circuit/ripple-review/check.mjs JadeStudio/Two-leads/Orchid
node docs/jade-circuit/ripple-review/assemble.mjs JadeStudio/Two-leads/Orchid
python3 -m http.server 4293 --bind 127.0.0.1 --directory JadeStudio/Two-leads/Orchid
```

Open [Sui Wen](http://127.0.0.1:4293/Ripple.html#wen-face-side-compare) or [the swordsman](http://127.0.0.1:4293/Ripple.html#swordsman-face-side-compare). Uncheck Close-up for the walking cameras. Profile is on the left, Ripple on the right. The comparison remains separate from gameplay.

- Two-leads contains the original rigs, motion inputs, GLB iterations, tests and design notes. Orchid supplies both leads, River supplies residents and public/jade/court supplies the courtyard. The viewer adds the animated groom and collar at runtime.
- Art contains original PNGs and courtyard review renders. The local ZIP duplicates these files.
- Unreal/JadeCourtyard contains the Unreal project preparation. It has not been verified in Unreal Editor.
- See Two-leads/Decisions.md for the CMU walk sources. The base head uses MakeHuman CC0 geometry. Reference takes remain unapproved for gameplay.
