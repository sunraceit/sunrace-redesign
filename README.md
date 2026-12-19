# SunRace Website Redesign — Frontend Prototype

Responsive homepage prototype built with React, TypeScript, Vite, CSS, and lucide-react.

## Requirements
- Node.js 18 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Where to edit
- `src/data.ts` — product names, categories, descriptions, and product image URLs.
- `src/translations.ts` — Indonesian and English copy for the site.
- `src/i18n.tsx` — shared language state and language switch.
- `src/WhatsAppButton.tsx` — floating WhatsApp button, phone number, and prefilled message.
- `src/App.tsx` — page sections, interactions, navigation, FAQ, dealer search.
- `src/AboutPage.tsx` and `about.html` — the full About page and its page metadata.
- `src/index.css` — base styles and brand color tokens.
- `src/App.css` — full responsive layout and components.
- `index.html` — page title and SEO description.
- `vite.config.ts` — build inputs for the homepage and About page.

## Notes
- The homepage and About page support Indonesian and English. The language choice is saved in the browser and shared across both pages.
- This is a design-first prototype. Product prices, specifications, warranty terms, official dealer records, and final company contact details are intentionally not hardcoded.
- The product images currently reference public images hosted by the existing SunRace website. Replace them with approved, optimized local assets before production.
- Dealer search opens Google Maps using the visitor's city/area and the query `Dealer SunRace [area]`. A verified dealer directory/API can replace this simple search later.
- The contact CTA currently links to the public SunRace contact page.
