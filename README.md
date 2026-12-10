# clydeetan.github.io

Portfolio site for Clyde Enrique Tan, Salesforce Technical Architect. It's live at https://clydeetan.github.io.

A single static page (`index.html`, `styles.css`, `script.js`) with no build step. GitHub Pages serves it from the root of `main`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Test

The tests use Node 18+ and Playwright, with Chromium installed.

```bash
npm test
```

## Update content

- Text: edit `index.html`.
- CV: replace `assets/CV_ClydeEnriqueTan_DEC_2026.pdf`. If you rename the file, update the links in `index.html` and `tests/site.test.js`.
- Photo: replace `assets/avatar-placeholder.svg`, or point the `.avatar` `<img>` at a new image.
