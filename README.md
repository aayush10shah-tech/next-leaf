# Next Leaf

A plant puzzle for CrackleHacks 2026 (theme: Plants). A plant grows a leaf, turns, and grows the next one. You choose how far it turns, and try to keep as much leaf area in the sun as you can.

**Play:** https://aayush10shah-tech.github.io/next-leaf/

- Four puzzle plants, five tries each. The goal is 97% of the best angle for that plant.
- After the puzzle, the sun caught at every angle from 0° to 180° is drawn, with your tries and the golden angle marked.
- "Your own" lets you change leaf number, size, stalk and spacing, and watch the best angle move.

## How it works

`src/light.ts` is the whole model. Each leaf is a flat, level oval. Sunlight is parallel rays from three directions (morning, noon, afternoon), so every leaf can be slid along the rays onto the ground. Going from the top leaf down on a fine grid, a leaf is lit wherever no higher leaf has claimed that cell. The score is lit cells divided by all leaf cells. The curve measures 361 angles this way, in the browser.

## What the model says

For these four invented plants the golden angle (137.5°) gets 91% to 96% of the best angle's light, so it is not the winner here. That is a statement about this simple model, not about real plants.

## Limits

Real leaves tilt, curl, track the sun and differ in size; none of that is modelled. The sun directions are an illustration, not a latitude. The plants are not species. Real phyllotaxis comes from how auxin gathers at the shoot tip ([Reinhardt et al. 2003](https://doi.org/10.1038/nature02081)); whether the golden angle is special for light capture is debated ([Strauss et al. 2020](https://doi.org/10.1111/nph.16040)).

## Run it

```
npm install
npm run dev
npm test
npm run study   # the table of best angles
```

## Built with and credits

TypeScript, React, Vite, Vitest. Fonts: EB Garamond and Courier Prime (SIL Open Font License, via Fontsource). The deploy workflow, LICENSE and compiler settings were copied from an earlier project of mine; all app code is new, written Dec 20 2026.

## AI statement

This project was made by Aayush Shah with the assistance of Claude Code. Claude was used to propose the idea, write the code and test features, and draft the write-up, slides and demo video. The app itself uses no AI.
