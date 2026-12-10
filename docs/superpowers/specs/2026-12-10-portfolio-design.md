# Portfolio site — design

## Intent
A one-page portfolio for Clyde Enrique Tan, Salesforce Technical Architect, at
https://clydeetan.github.io. It shows skills, experience and what he offers a
company, to help land a next architect role, locally or overseas.

**Audience:** recruiters and hiring managers. They should be able to judge fit in
about 30 seconds, then download the CV or get in touch.

## Goals
- Hero shows who he is and why he's credible (8 years, 18 credentials, 7 architect certifications) with **Download CV** and **Contact** buttons.
- Skills, case studies, experience and certifications can be scanned quickly.
- Fast, works on mobile, accessible, and has no build step or dependencies.

## Non-goals
- Blog, CMS, multiple pages, contact form backend, analytics.

## Anti-goals
- Anything that looks like official Salesforce branding: no Salesforce logos, and no certification badge images that copy their trademarks. Certifications are shown as text.
- Naming confidential clients. Case studies stay anonymized ("a global client", "a technology brokerage", "a national internet service provider").
- Heavy animation or slow loading.

## Approaches considered
1. **Plain HTML + CSS + minimal JS** (chosen): no build step, served directly by GitHub Pages, nothing to maintain.
2. Astro: content in a data file and a GitHub Action build. Easier to grow, but adds tooling.
3. React/Next.js: overkill for a static single page.

Clyde picked option 1.

## Content (source: CV, Dec 2026)
- **Contact:** clydeenriquetan@gmail.com · +63 956 950 6223 (Clyde chose to show it) · LinkedIn https://www.linkedin.com/in/clydeetan/ · Trailhead https://www.salesforce.com/trailblazer/tanclydee
- **CV download:** `assets/CV_ClydeEnriqueTan_DEC_2026.pdf`
- **Photo:** placeholder (initials avatar "CT"), to be swapped later.

## Page structure (top to bottom)
```
[CT] Clyde Enrique Tan         About Skills Work Experience Certs Contact
-------------------------------------------------------------------------
 (photo)  Salesforce Technical Architect
          8 yrs · 18 credentials · 7 architect certs
          [Download CV]  [Contact me]   in  Trailhead
-------------------------------------------------------------------------
About        – professional summary (2–3 lines)
Skills       – 4 groups as chips: Architecture & design / Development /
               Leadership / DevOps & AI
Selected work – 4 anonymized case studies, each Problem → Approach → Outcome:
               1. Apex framework redesign (god classes → feature layers)
               2. Territory management redesign (daily failures → rare)
               3. On-prem commission system → Salesforce (LDV, split engine)
               4. Building delivery teams (PH team rebuild + graduate pipeline)
Experience   – timeline, VISEO (2024–present) back to Accenture (2018)
Certifications – 18, grouped: Architect (7) / Developer & Admin (6) /
               Consultant, Specialist & AI (5)
Education    – BS Computer Science, Christ the King College, plus awards
Contact      – email, phone, LinkedIn, Trailhead, Download CV
```

## Visual direction (builder's call, stated to Clyde)
Clean and professional: lots of whitespace, one deep-blue accent, a system font
stack (no web font downloads), a sticky top nav, and light/dark mode that follows
the system setting. Content max width is about 1100px, and the layout goes to a
single column on mobile.

## Files
```
index.html
styles.css
script.js        # mobile nav toggle, current-year footer (optional)
assets/CV_ClydeEnriqueTan_DEC_2026.pdf
assets/avatar-placeholder.svg
README.md
```

## Left to the builder
- Exact wording of case-study text (drawn only from CV facts; no invented metrics).
- SEO/Open Graph meta tags and favicon.
- Spacing, type scale and colors within the direction above.

## Deployment
GitHub Pages from the `main` branch root. Requires the repo to be **public**, which Clyde switches manually on github.com.
