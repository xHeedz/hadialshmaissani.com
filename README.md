# hadialshmaissani.com

Static site. Every page is generated from `src/content.mjs` by `src/build.mjs`.

## Deploy

Run `./deploy.sh`. It builds, backs up the live site on the server, uploads `site/` and keeps the files that exist only on the server. Doing it by hand means copying the contents of `site/` into the web root on the server. Keep these existing files from the current web root, since the pages link to them:

- `certs/` (all certificate files)
- `cv.pdf`, `portfolio.pdf`
- `fourier-report.pdf`, `soc-brief.pdf`
- `fourier-original.wav`, `fourier-filtered.wav`, `fourier-recon-8khz.wav`, `fourier-aliased-5khz.wav`

All existing URLs still work: `project-*.html` pages keep their names, `work.html` now forwards to `projects.html` and `journey.html` forwards to `about.html`. New project pages: `project-automl.html`, `project-smart-lab.html`, `project-homelab.html`, `project-8-bit-computer.html`, `project-science-fair.html`, `project-anti-sway-gantry.html`, `project-edge-llm.html`, `project-club-websites.html`, `project-black-hole.html`.

`sitemap.xml` and `robots.txt` sit in `site/` and belong at the web root. After the first deploy, submit `https://hadialshmaissani.com/sitemap.xml` in Google Search Console.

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
