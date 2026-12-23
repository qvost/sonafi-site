# Sanofi reimagined

An independent Sanofi website concept by Siddid Pandey. Built with React 19, Three.js, Vite and strict TypeScript. Content reviewed on 22 December 2026.

## Run

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The build type-checks, bundles and prerenders the homepage to `dist/`. It can be served by a static host. The existing public demo is [sonafi.vercel.app](https://sonafi.vercel.app); local edits do not update that deployment.

## Experience

- The first slide opens on a cutaway of an immune cell. Choose Show surface to close it. Arrows, swipes and keyboard controls switch to portraits of Céline, Xavier and Wei. Select a portrait to read the story.
- The 3D gallery lets visitors rotate and zoom an immune cell, DNA double helix and antibody. Focus a model to turn it with arrow keys, zoom with plus and minus, or reset with Home. The cell slider separates the membrane, internal structures and nucleus. Escape closes the gallery.
- Rotation stops offscreen and while the tab is hidden. Reduced motion starts the viewer paused. Each model has a still image for browsers without WebGL 2.
- The light and dark themes use local typography and photographs. The site remembers the selected theme when storage is available.
- Choose a research topic to reshape a cloud of particles. Select a sphere or a development stage to see how many clinical projects Sanofi reported at that stage.
- Five selected medicine/program records with therapy and status filters, region-specific approvals, study links and sources. This selection is distinct from the complete R&D pipeline.
- Medicine, condition and study search, including Command/Ctrl+K.
- Three real published stories, four dated news items, access and climate sections, a country directory and an on-demand partnership film.
- Native dialogs, skip navigation, visible focus and responsive navigation.

## Research and implementation

- [Research and source record](docs/research.md): company, brand, science, medicine status corrections, people, AI, environment, access, partnership and news.
- [Artwork and interaction](docs/interactive-art.md) covers the gallery and the archived Canvas prototype.
- [Mobile loading and 3D gallery performance](docs/performance-3d.md) covers the redesign and the paused model check. [Earlier measurements](docs/performance.md) cover the previous version.

Edit the dated content in `src/sanofi-content.ts`, the page sections and dialogs in `src/components/` and the 3D scenes in `src/interactive-art/specimens/` and `src/interactive-art/pipeline/`. Theme and layout rules are in `src/styles.css`, `src/immersive.css`, `src/editorial.css`, `src/medicine.css` and `src/gallery.css`. The prerendering script is `scripts/prerender.mjs`.

The entry bundle contains the page and its controls. Artwork code loads when its region enters view. Dialog content loads when opened. The 15-second film is requested only after the visitor chooses it. No animation framework, CSS utility compiler, opening preloader or third-party tracker is needed.

## Content boundaries

This is an independent portfolio project, not an official Sanofi property. Medicine summaries link to primary sources and local prescribing information; they are not medical advice. Pipeline totals describe the snapshot accompanying the 30 October 2026 results. Stories paraphrase real published accounts, with compensation and experience disclosures. Climate commitments are identified as targets.

Official brand assets, fonts, photos and the supplied film retain their existing ownership. The three original models illustrate scientific concepts. They do not simulate biology or predict treatment effects. The original pitch documents are archived context; use `docs/research.md` for current sourced content.
