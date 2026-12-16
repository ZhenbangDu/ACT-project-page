# ACT project page

Project page for **Make Room for the Text: Self-Evolving Agentic Text–Scene Co-Design for Informative Video Generation** (ACT and IVBench).

Static site: `index.html` plus `static/` (CSS, JS, figures rendered from the paper PDFs, and the comparison videos from the supplementary material). No build step.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

## Before going public

- Fill in the author block and BibTeX (marked `TODO` in `index.html`).
- Point the Paper / arXiv / Code / IVBench buttons at real links.
- Remove `<meta name="robots" content="noindex, nofollow">`.
- Enable GitHub Pages (Settings → Pages → Deploy from branch `main`, root). Note that a Pages site is public even when the repository is private.
