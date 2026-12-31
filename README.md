# lohit.dev

The portfolio of Dinavahi Lohith Sai, a backend developer working in Go, Rust and TypeScript. It is a single page with projects, open source pull requests, Android apps and a few things to play with. It is live at [lohitdev.vercel.app](https://lohitdev.vercel.app).

```mermaid
flowchart LR
    data([src/data]) --> app[React app]
    app --> vite[Vite build]
    vite --> vercel[Vercel]
    vite --> docker[nginx container]
    app -.-> graph[(contribution graph API)]
    app -.-> counter[(count.getloli.com)]
    app -.-> github[(GitHub issues API)]
```

## Stack

TypeScript, React, Tailwind CSS, Motion, Vite, Bun, Prettier, Husky, Docker, GitHub Actions.

## Where things are

| Path                   | What is in it                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `src/data`             | Every fact on the page (`index.ts`) and two generated JSON files                       |
| `src/sections`         | One file for each part of the page, top to bottom                                      |
| `src/features`         | One folder for each bigger thing: basketball, dock, hero, open source, projects, stack |
| `src/components`       | Small pieces used in several places                                                    |
| `src/hooks`, `src/lib` | Shared hook and plain TypeScript helpers                                               |
| `public`               | Images, app screenshots and the résumé, served at fixed addresses                      |
| `src/styles`           | Global CSS only: base elements, keyframes and the theme colours                        |

Styling is Tailwind classes in the components. The one exception is the stack's tray (`features/stack/stack.css`), because `tray.ts` switches its classes on and off.

## Run

```bash
bun install
bun run dev
```

Or with Docker, on http://localhost:8080:

```bash
docker build -t lohit.dev .
docker run --rm -p 8080:80 lohit.dev
```

## Scripts

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `bun run build`   | Type-check and build into `dist/`              |
| `bun run format`  | Format everything with Prettier                |
| `bun run check`   | Format check and type check (runs on commit)   |
| `bun run contrib` | Save a fallback copy of the contribution graph |

## Editing

Facts, links and pull requests live in `src/data/index.ts`.

The handwritten notes are letter outlines in `src/data/letters.json`. To add a phrase, put it in `scripts/letters.py` and run `python3 scripts/letters.py` (needs `fonttools` and `brotli`).

The résumé is `scripts/resume.html`. To change it, edit that file, open it in Chrome and print it to PDF (no margins) over `public/resume/resume.pdf`, then replace `public/resume/resume.webp` with a picture of the page. It uses the Carlito font.
