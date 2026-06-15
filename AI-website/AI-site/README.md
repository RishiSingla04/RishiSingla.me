# AI Site — Rishi Singla Portfolio

A reimagined portfolio built from scratch to market UX/UI design and developer roles. Dark prism aesthetic with dual-mode hero, interactive case study, and scroll-driven animations.

## Pages

- `index.html` — Main portfolio with Design/Dev/Both mode switcher, bento work grid, experience timeline, skills, and contact
- `sawi.html` — Full SAWI case study with process timeline, before/after slider, artifacts, accessibility section, and impact metrics

## Preview

From the `AI site` folder:

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080)

## Structure

```
AI site/
├── index.html
├── sawi.html
├── css/main.css
├── js/main.js
└── assets/
    ├── sawi-preview.svg
    └── hotel-preview.svg
```

Resume PDF is linked from the parent folder at `../assets/Rishi-Singla-Resume.pdf`.

## Features

- Custom cursor with magnetic hover states
- Scroll progress indicator and reveal animations
- Hero mode switcher (Design / Dev / Both) with live terminal output
- Animated stat counters
- Bento grid with 3D tilt on hover
- SAWI case study with expandable process steps and drag-to-compare slider
- Fully responsive with mobile navigation
