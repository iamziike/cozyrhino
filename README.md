# Cozy Rhino

The website of Cozy Rhino, built with Next.js and Tailwind CSS.

```sh
pnpm install
pnpm dev
```

The name, email address and links are in `src/constants/site.ts`.

The pictures are rows of characters in `src/sprites`. Each character is one pixel, and `src/sprites/palette.ts` gives it a colour.

Moving pictures are lists of frames in `src/sprites/animations.ts`.

The colours and creatures of each time of day are in `src/app/day-periods.css`. The visitor's clock picks one (`src/lib/day-period.ts`), and clicking the sun or moon moves on to the next.
