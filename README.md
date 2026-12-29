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

## Art

These are all CC0, recoloured to fit:

- Pines: [Pixel Pine Tree Assets](https://opengameart.org/node/97850) by pistachio
- Bird: [Bird](https://opengameart.org/content/bird-2) by rmazanek
- Clouds: [Old Frogatto Clouds](https://opengameart.org/content/old-frogatto-clouds) by Jetrel
