# hadialshmaissani.com

Static site. Every page is generated from `src/content.mjs` by `src/build.mjs`.

## Publish

The site is hosted on GitHub Pages. Every push to `main` builds the pages and publishes `site/` (see `.github/workflows/pages.yml`).

Certificates, `cv.pdf`, `portfolio.pdf`, `fourier-report.pdf`, `soc-brief.pdf` and the Fourier audio files go in `site/` so they publish with everything else.

## Tools

- `tools/og/render.py`: regenerates the link preview images.
- `tools/qa/shots.py` and `tools/qa/contrast.py`: screenshots, page errors and a contrast check.

Project conventions for Claude Code are in `CLAUDE.md`.

## Edit content

1. Change text, projects, courses or dates in `src/content.mjs`.
2. Run `node src/build.mjs` (Node 18 or newer). The HTML files in `site/` are rewritten.

Project colours, headlines and media are set in the `looks` object in the same file.

## What is in `site/assets`

- `css/site.css`, `js/site.js`: layout, light and dark mode, smooth scrolling and scroll animations (GSAP, ScrollTrigger, Lenis in `vendor/`).
- `js/scenes.js`, `js/models.js`, `js/stage.js`: live 3D scenes built with three.js (`vendor/three/`). The home page laptop, the CPU chip, the 3ayn glasses and the driver index road run live; every other project uses a pre-rendered image from `img/render/`.
- `models/3ayn-glasses.glb`: the glasses model from the 3ayn repository.
- `video/`: short muted loops cut from the fire reporting and SOC demo recordings.
- `img/work/`: screenshots and figures from the project repositories.
- `js/demos.js`: the interactive "Try it" demos on project pages.
- `img/og/`: the preview images shown when a page is shared on LinkedIn, WhatsApp or elsewhere, one per page and project.
- `src/diagrams.mjs`: the diagrams on the ByteMed, gantry and CPU pages.

Visitors who turn on reduced motion get the same pages without scroll animation, live 3D or autoplaying video.
