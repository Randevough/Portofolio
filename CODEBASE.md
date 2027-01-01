# Codebase

## Stack and commands
- Astro static site; TypeScript, GSAP, Lenis, vanilla CSS.
- `npm run dev -- --host 127.0.0.1`: local Astro server (4321).
- `npm run check`: Astro/TypeScript diagnostics.
- `npm run build`: production output in `dist/`.
- `npm run preview`: serve the production output.

## Entry points and UI
- `src/layouts/Base.astro`: shared document, metadata, navigation, startup guards.
- `src/pages/index.astro`: homepage sections and hero markup.
- `src/pages/work/`: project detail routes.
- `src/pages/404.astro`: missing-page route.
- `src/scripts/main.ts`: client interactions, hero canvas/video, yielding glyphs, surface ripple (WebGL with Canvas 2D fallback), intro timing and skip handling.
- `src/scripts/audio.ts`: existing interaction audio.
- `src/styles/global.css`: shared styles, responsive rules, motion/failsafe styles.
- `src/components/`: reusable Astro UI.
- `src/data/`: content data.
- `src/assets/`: build-processed assets.
- `public/assets/`: static media, including hero video and poster.

## Build and deployment
- `astro.config.mjs`: Astro configuration and sitemap integration.
- `.github/workflows/deploy.yml`: GitHub Pages deployment.
- `public/CNAME`: custom domain.
