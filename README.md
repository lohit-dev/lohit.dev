# lohit.dev

Personal portfolio of **Dinavahi Lohith Sai**: [lohitdev.vercel.app](https://lohitdev.vercel.app)

React, TypeScript and Motion, built with Vite.

## Run

```bash
npm ci
npm run dev
npm run build     # output in dist/
```

## Edit

All facts, links and pull requests live in `src/data.ts`. Add a pull request as one line in `pulls`; the count updates itself.

## Handwriting

The handwritten notes are letter outlines in `src/letters.json`. After adding a phrase to `scripts/letters.py`, run `python3 scripts/letters.py` (needs `fonttools` and `brotli`).

## Contribution graph and visitor counter

The graph loads live; `npm run contrib` saves a fallback snapshot. The counter is count.getloli.com, with a placeholder sprite from Moe-Counter (`src/assets/moe`).
