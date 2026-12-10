# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the one-page recruiter-facing portfolio for Clyde Enrique Tan, served by GitHub Pages at https://clydeetan.github.io.

**Architecture:** Static `index.html` + `styles.css` + `script.js` at the repo root, with no build step. A Playwright check script (`tests/site.test.js`, run with Node) loads the page through a local static server and asserts structure, content, links and layout.

**Tech Stack:** HTML5, CSS (custom properties, `prefers-color-scheme`), vanilla JS. Tests: Node + the preinstalled `playwright` package and Node's built-in `node:test`/`node:assert`. Local server: `python3 -m http.server`.

**Spec:** `docs/superpowers/specs/2026-12-10-portfolio-design.md`

## Global Constraints

- Contact values, verbatim: email `clydeenriquetan@gmail.com`; phone display `+63 956 950 6223`, href `tel:+639569506223`; LinkedIn `https://www.linkedin.com/in/clydeetan/`; Trailhead `https://www.salesforce.com/trailblazer/tanclydee`.
- CV path: `assets/CV_ClydeEnriqueTan_DEC_2026.pdf` (copied from the uploaded PDF; GitHub Pages is case-sensitive).
- No Salesforce logos or badge images; certifications are shown as text.
- No client names in case studies. Use "a global client", "a technology brokerage", and "a national internet service provider". No metrics that aren't in the CV.
- No external requests at runtime: no web fonts, CDNs or analytics. System font stack.
- External links use `target="_blank" rel="noopener"`.
- Section ids, in order: `about`, `skills`, `work`, `experience`, `certifications`, `education`, `contact`.
- Accent: one deep blue (light `#0b5cad`, dark `#6cb4ff`). Max content width `1100px`.

## Review Focus

1. **Phone width 375px:** long strings (cert names, email) must not cause horizontal scroll. Test in Task 3.
2. **Mobile nav with keyboard:** the toggle button must be reachable, expose `aria-expanded`, and close after a link is chosen. Test in Task 3.
3. **JavaScript disabled:** the content and nav links must still be readable and usable (the nav shows when JS is off). Test in Task 3.
4. **Dark mode:** the background and text must both switch, with readable contrast. Test in Task 3.
5. **CV link:** must resolve (HTTP 200, `application/pdf`) at the exact path. Test in Task 1.

---

### Task 1: Skeleton, assets and test harness

**Files:**
- Create: `index.html`, `styles.css` (empty stub), `script.js` (empty stub), `assets/CV_ClydeEnriqueTan_DEC_2026.pdf`, `assets/avatar-placeholder.svg`, `tests/site.test.js`, `package.json`

**Interfaces:**
- Produces: `tests/site.test.js` exports nothing. It starts `python3 -m http.server 8765` from the repo root in a `before` hook and kills it in `after`. Helper `openPage({ width = 1280, colorScheme = 'light', javaScriptEnabled = true })` returns a Playwright `page` at `http://localhost:8765/`. Later tasks append `test(...)` blocks to this file.
- `package.json`: `{ "private": true, "scripts": { "test": "node --test tests/" } }`. No dependencies; `playwright` resolves globally.

- [ ] **Step 1: Copy assets.** Copy `/root/.claude/uploads/835391e3-db6d-588f-bd1c-6ec8bc7a8a62/179dfe22-CV_ClydeEnriqueTan_DEC_2026.pdf` to `assets/CV_ClydeEnriqueTan_DEC_2026.pdf`. Create `assets/avatar-placeholder.svg`: a circle with "CT" initials in the accent color.
- [ ] **Step 2: Write failing tests**
  - `skeleton: sections in order` — the `section[id]` ids equal `['about','skills','work','experience','certifications','education','contact']`.
  - `skeleton: nav links target sections` — every `nav a[href^="#"]` points to an existing id.
  - `skeleton: no console errors` — zero `console` errors or `pageerror` events on load.
  - `cv: link resolves` — `a[href="assets/CV_ClydeEnriqueTan_DEC_2026.pdf"]` exists; `fetch` of it returns status 200 and the `content-type` includes `pdf`.
- [ ] **Step 3: Run** `npm test`. Expected: FAIL (no `index.html`).
- [ ] **Step 4: Implement `index.html`.** `lang="en"`, the header with the nav, empty `<section>`s with the ids above and `<h2>` headings, a hero `<header>` containing the CV link, and links to `styles.css` and `script.js` (`defer`).
- [ ] **Step 5: Run** `npm test`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: page skeleton, assets and test harness` (also add the spec and the plan).

### Task 2: Content

**Files:** Modify `index.html`; Modify `tests/site.test.js`

**Interfaces:**
- Consumes: `openPage` (Task 1).
- Produces: class names that Task 3 styles: `.hero`, `.stats`, `.btn`, `.btn-primary`, `.chips`, `.case`, `.timeline`, `.job`, `.cert-group`, `.contact-list`.

- [ ] **Step 1: Write failing tests**
  - `hero` — `h1` text is `Clyde Enrique Tan`; hero contains `Salesforce Technical Architect`; `.stats` contains `8`, `18` and `7`; it has a CV link and an `a[href="#contact"]`.
  - `skills` — 4 groups, with headings `Architecture & design`, `Development`, `Leadership`, `DevOps & AI`.
  - `work` — exactly 4 `.case` elements, each with "Problem", "Approach" and "Outcome" labels; page text does not match `/Capgemini client|PLDT|Globe/`.
  - `experience` — 7 `.job` elements, the first containing `Salesforce Technical Architect` and `VISEO`, the last containing `Accenture`.
  - `certifications` — 18 certification list items; group headings contain `Architect (7)`, `Developer & Admin (6)`, `Consultant, Specialist & AI (5)`.
  - `education` — contains `BS Computer Science` and `Christ the King College`.
  - `contact` — hrefs are exactly `mailto:clydeenriquetan@gmail.com`, `tel:+639569506223`, the LinkedIn URL and the Trailhead URL; external links have `target="_blank"` and `rel` contains `noopener`.
- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Fill `index.html`** from the CV text (see the spec's Content and Page structure). Case studies: (1) Apex framework redesign, (2) territory management redesign, (3) commission system migration with LDV, (4) building delivery teams (PH team rebuild and graduate pipeline). Experience: all 7 roles with dates and the CV bullets, lightly condensed. Use `<title>Clyde Enrique Tan · Salesforce Technical Architect</title>`.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: portfolio content from CV`.

### Task 3: Styling, responsive layout, dark mode, mobile nav

**Files:** Modify `styles.css`, `script.js`, `index.html` (nav toggle button); Modify `tests/site.test.js`

**Interfaces:**
- Consumes: the class names from Task 2.
- Produces: `script.js` toggles the `nav-open` class on `<body>` from `button.nav-toggle` (sets `aria-expanded`), and closes it when a nav link is clicked. `<html>` gets the class `js` from `script.js`, and the CSS hides the collapsed nav only under `.js` (no-JS fallback).

- [ ] **Step 1: Write failing tests**
  - `layout: no horizontal scroll at 375px` — `document.documentElement.scrollWidth <= 375`.
  - `nav: mobile toggle` — at 375px, `nav a` links are hidden; click `.nav-toggle` → visible and `aria-expanded="true"`; click a link → hidden again and `aria-expanded="false"`.
  - `nav: works without JS` — with `javaScriptEnabled: false` at 375px, the nav links are visible.
  - `theme: dark mode` — the `body` background color differs between `colorScheme: 'light'` and `'dark'`, and in dark mode the background luminance is under 0.2.
  - `a11y: focus visible` — after focusing the first nav link with the keyboard, its computed `outline-style` is not `none`.
- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement the CSS:** custom properties for colors with a `@media (prefers-color-scheme: dark)` override, system font stack, sticky header, grid layouts that collapse to one column under `720px`, `overflow-wrap: anywhere` on contact and cert text, a `:focus-visible` outline, and `scroll-behavior: smooth` wrapped in `prefers-reduced-motion: no-preference`. Implement `script.js` per the Interfaces block above.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Visual check:** take screenshots at 1280px and 375px in both light and dark, and look at them.
- [ ] **Step 6: Commit** `feat: styles, responsive layout, dark mode, mobile nav`.

### Task 4: Meta, README, publish

**Files:** Modify `index.html` (`<head>`), `README.md`; Create `favicon.svg`; Modify `tests/site.test.js`

- [ ] **Step 1: Write failing test** `meta` — the page has a `meta[name="description"]`, `og:title`, `og:description`, `og:url` = `https://clydeetan.github.io/`, `meta[name="viewport"]`, and `link[rel="icon"][href="favicon.svg"]`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** the meta tags and `favicon.svg` (the "CT" monogram). Update the README: what the site is, how to run it locally (`python3 -m http.server`), how to test (`npm test`), and that GitHub Pages deploys from the `main` root.
- [ ] **Step 4: Run** `npm test`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat: meta tags, favicon, README` and push `main` (`git -c push.negotiate=true push -u origin main`).
- [ ] **Step 6: Tell Clyde** to make the repo public and enable Pages (Settings → Pages → Deploy from branch → `main` / root) if it isn't enabled automatically.
