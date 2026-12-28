# Portfolio

One long page whose sections morph into each other as you scroll: a basketball becomes a staircase of repos, then a grid of projects, a hand of skill cards, a guitar, and a ball again.

Built with React, TypeScript, Vite, Tailwind CSS, Motion and Lenis.

## Run it

```sh
npm install
npm run dev       # work on it at http://localhost:5173
npm run build     # check types and build into dist/
npm run preview   # look at the built site
```

`dist/` is a plain static site, so any static host can serve it.

## Change the words

Everything you read on the page is in `src/content/`:

| File | What is in it |
| --- | --- |
| `profile.ts` | Name, introduction, email, links, internships and degree |
| `repos.ts` | The eight steps of the staircase and what each taught you, and the contribution count |
| `projects.ts` | The six projects, and the steps of each video |
| `skills.tsx` | The eight cards, their drawings, and the groups the buttons play |

Colours are in `src/theme/themes.ts`.

The layout has room for exactly eight projects on the staircase, six on the grid and eight skills. Replace one rather than adding a ninth.

### Project videos

Each project has three files in `public/media/`, named after its `id`:

- `sitcoin.mp4`, 1280 by 800, for the project page
- `sitcoin-small.mp4`, 720 by 450, for the tile
- `sitcoin.jpg`, shown until the video plays

MunchMap is a phone recording, so its sizes are 780 by 1688 and 390 by 844.

## How the morphing works

Every shape is drawn on one canvas from eight pieces, and every piece has the same number of points, so any shape can turn into any other.

- `src/morph/scene.ts` works out where the pieces go in each section for the current screen size.
- `src/morph/progress.ts` turns the scroll position into "which section, and how far into the next morph".
- `src/morph/renderer.ts` draws one frame, and `background.ts` draws the moving gradient behind it.
- `src/morph/warmUp.ts` prepares the graphics card during the introduction, so the first scroll is smooth.
- `src/morph/MorphProvider.tsx` connects all of that to React.

When a morph lands, real elements (video tiles, cards, steps) fade in exactly on top of the drawn ones.
