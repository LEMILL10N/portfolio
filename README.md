# Abdellah Rahil — Portfolio

Personal portfolio of **Abdellah Rahil**, IT Support & Junior Developer based in
Casablanca, Morocco. Live at [itsmeabdo.netlify.app](https://itsmeabdo.netlify.app/).

## Design

Apple **Liquid Glass** style: translucent frosted-glass surfaces
(`backdrop-filter` blur + saturation), specular edge highlights, layered
gradient sheen, large continuous corner radii and a floating pill nav —
all over a vibrant animated aurora backdrop so the glass reads as glass.
Dark and light themes, both remembered between visits.

## Sections

- **Home** — intro, availability, CV downloads (FR + EN), social links
- **About** — hybrid support + developer profile, copy-email button
- **Experience** — MD Call Center, RATP Dev Casablanca, Lotus Capital, OFPPT
- **Skills** — IT support, frontend, backend, automation & tools, languages
- **Projects** — selected GitHub work, filterable/searchable with a detail modal
- **Contact** — email, phone/WhatsApp, and a form that composes an email
  in the visitor's own mail app (no backend needed)

## Features

- Liquid-glass design system with springy hover/press micro-interactions
- Dark/light theme toggle, remembered between visits (`localStorage`)
- **Living, interactive background** — pointer-reactive aurora orbs, a liquid
  glow trailing the cursor, canvas glass bubbles / light motes that scatter
  from the pointer, click ripples with droplet bursts, scroll parallax with
  slow hue drift, touch stirring, and pointer-tracked specular sheen on
  glass cards. Vanilla JS/canvas, adaptive quality, pauses when hidden,
  calm static frame under `prefers-reduced-motion`
- Optional background music — only plays when the visitor presses play
- Project filtering by category + live search by name/technology
- Scroll-reveal animations, active-nav highlighting, scroll progress,
  back-to-top button, mobile menu
- Accessible: skip link, focus states, ARIA labels, keyboard-friendly modal,
  `prefers-reduced-motion` and `prefers-reduced-transparency` support,
  opaque fallback where `backdrop-filter` is unavailable
- SEO/social meta tags, JSON-LD person schema, SVG favicon, OG image

## How to run

No build step. Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8080
```

Then open <http://localhost:8080>.

## Stack

HTML · CSS · JavaScript · Font Awesome · Google Fonts (Inter, JetBrains Mono)

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and content |
| `style.css` | Liquid-glass design system, themes, responsive layout |
| `script.js` | Theme, nav, projects, form, music, living background |
| `favicon.svg` | Site icon |
| `portrait.webp` / `portrait.jpg` | Portrait photo |
| `og-image.jpg` | Social sharing preview image |
| `Rahil_Abdellah_CV_FR.pdf` | CV — French |
| `Rahil_Abdellah_CV_EN.pdf` | CV — English |
