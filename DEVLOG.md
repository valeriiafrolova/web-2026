# DEVLOG

Keep short weekly notes:
- What did you build this week?
- Problems faced (and how you solved them)
- A small code snippet you're proud of
- Plans for next week

## Week 1
-

## Week 2 — LR2 (HTML & semantics)
- Theme #5 Online IT Courses Catalog ("Syntax"). Built 4 pages from the Figma mockups: Home, Courses, Course details, Enrollment.
- Moved repeated blocks (header, footer, course card, breadcrumbs, picture) to EJS partials; pages are rendered by `scripts/build-html.js` from JSON data.
- Responsive images: webp + png fallback in 3 widths with `srcset`/`sizes`.
- Added schema.org `Course` JSON-LD on the details page.
- i18n bonus: moved UI strings to `src/i18n/en.json`, added `t()` / `i18n()` / `i18nAttr()` EJS helpers and `data-i18n*` attributes, plus `npm run check:i18n` to catch strings without a key.
- Problem: ESLint 9 no longer reads `.eslintrc.cjs` → migrated to flat `eslint.config.js`.
- Problem: Vite needs every page as an entry → `rollupOptions.input` with 4 pages, `base: "./"` for GitHub Pages.

## Week 3
-

## Week 4
-
