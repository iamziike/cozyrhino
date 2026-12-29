# Cozy Rhino

The website of Cozy Rhino, built with Next.js and Tailwind CSS.

```sh
pnpm install
pnpm dev
```

The name, email address and links are in `src/constants/site.ts`.

The campsite is one small canvas, scaled up so every pixel shows. `src/scene/start-scene.ts` draws it frame by frame, and the other files in `src/scene` each look after one part of it, such as the wind, the light or the bird.

The colours and creatures of each time of day are in `src/scene/periods.ts`, and the sky shown while it loads is in `src/app/day-periods.css`. The visitor's clock picks the time of day (`src/lib/day-period.ts`), and clicking the sun or moon moves on to the next.

All the pictures share `public/scene/atlas.png`, and `src/scene/atlas.ts` says where each one is.

The sounds are in `public/sounds`, and `src/sound/start-sounds.ts` sets how loud each one is at each time of day.

## Sounds

These are all CC0, recorded by Joseph Sardin for [BigSoundBank](https://bigsoundbank.com), trimmed and made to loop:

- Fire: [Big Branching Fire #1](https://bigsoundbank.com/big-branching-fire-1-s0987.html)
- Burst: [Gasoline Fire #1](https://bigsoundbank.com/gasoline-fire-1-s1340.html)
- Birds: [Birds Waking #4](https://bigsoundbank.com/birds-waking-4-s1906.html)
- Wind: [Forest, Wind in the Trees](https://bigsoundbank.com/forest-wind-in-the-trees-s0904.html)
- Crickets: [Field Cricket](https://bigsoundbank.com/field-cricket-s1020.html)
- Owl: [Tawny Owl #1](https://bigsoundbank.com/tawny-owl-1-s1763.html)

## Art

These are all CC0, recoloured to fit:

- Pines: [Pixel Pine Tree Assets](https://opengameart.org/node/97850) by pistachio
- Bird: [Bird](https://opengameart.org/content/bird-2) by rmazanek
- Clouds: [Old Frogatto Clouds](https://opengameart.org/content/old-frogatto-clouds) by Jetrel
