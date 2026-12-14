# portfolio

Portfolio of Rahul Prajapati, DevOps / Site Reliability Engineer.
Live at **https://webvortexx.github.io/portfolio/**.

A clean single page where each project sits next to a drawing of how it works. Plain HTML, CSS and a tiny script; no framework, no build step, nothing loaded from a CDN. Design decisions and tokens are in [DESIGN.md](DESIGN.md).

## Run locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Structure

| Path | What it is |
|---|---|
| `index.html` | The page: intro, selected work with drawings, experience, tools, contact |
| `css/site.css` | All styles; tokens at the top, diagram styles under `.dg` |
| `js/site.js` | Copy-email button and footer year (the page works without it) |
| `resume.html` | Résumé, styled for A4 print |
| `resume.pdf` | PDF made from `resume.html` |
| `fonts/` | Instrument Sans and IBM Plex Mono; Inter and JetBrains Mono for the résumé |
| `404.html`, `sitemap.xml`, `og.png`, `favicon.svg` | Hosting and sharing |

## Adding a project

Copy one `<article class="project">` in `index.html`. The drawing is an inline SVG with `class="dg"`: boxes are `<rect>`, labels `<text>`, lines `<path>` with `marker-end="url(#ah)"` for an arrow. Wrap the box that matters most in `<g class="hot">` to draw it in the accent colour. Keep the `viewBox` 560 wide.

## Update the résumé PDF

```sh
msedge --headless=new --no-pdf-header-footer --print-to-pdf=resume.pdf resume.html
```

## Credits

Fonts via Fontsource, SIL Open Font License: [Instrument Sans](https://github.com/Instrument/instrument-sans), [IBM Plex Mono](https://github.com/IBM/plex), Inter and JetBrains Mono.
