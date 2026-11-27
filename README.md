# Sanofi reimagined

An independent Sanofi website concept by Siddid Pandey. Built with React 19, Vite and strict TypeScript. Content researched on 28 November 2026.

## Run

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The build type-checks, bundles and prerenders the homepage to `dist/`. It can be served by a static host. The existing public demo is [sonafi.vercel.app](https://sonafi.vercel.app); local edits do not update that deployment.

## Experience

- Light editorial layout, official local typography and photography, violet accents and a persistent dark theme.
- Original interactive immune cell with six flexible receptors, a growing pose, pointer and keyboard controls, pause/reset, a still fallback and reduced-motion support. Animation suspends offscreen and in hidden tabs.
- Three current scientific priorities and dated pipeline totals linked to Sanofi's publications.
- Five selected medicine/program records with therapy and status filters, region-specific approvals, study links and sources. This selection is distinct from the complete R&D pipeline.
- Medicine, condition and study search, including Command/Ctrl+K.
- Three real published stories, four dated news items, access and climate sections, a country directory and an on-demand partnership film.
- Native dialogs, skip navigation, visible focus and responsive navigation.

## Research and implementation

- [Research and source record](docs/research.md): company, brand, science, medicine status corrections, people, AI, environment, access, partnership and news.
- [Performance evidence](docs/performance.md): baseline, changes, measurement conditions and results.
- [Artwork and interaction](docs/interactive-art.md): scene model, layer exports, integration and observed behavior.

`src/sanofi-content.ts` owns the dated content. `src/components/` contains the sections and dialogs. `src/interactive-art/` contains the editable Canvas runtime, elastic solver and cell scene. `src/styles.css` contains the responsive theme. `scripts/prerender.mjs` writes the initial HTML.

The entry bundle contains the page and its controls. Artwork code loads when its region enters view. Dialog content loads when opened. The 15-second film is requested only after the visitor chooses it. No animation framework, CSS utility compiler, opening preloader or third-party tracker is needed.

## Content boundaries

This is an independent portfolio project, not an official Sanofi property. Medicine summaries link to primary sources and local prescribing information; they are not medical advice. Pipeline totals describe the snapshot accompanying the 30 October 2026 results. Stories paraphrase real published accounts, with compensation and experience disclosures. Climate commitments are identified as targets.

Official brand assets, fonts, photos and the supplied film retain their existing ownership. The immune cell is original artwork depicting cell signaling, without simulating biology or treatment effects. The original pitch documents are archived context; use `docs/research.md` for current sourced content.
