# portfolio

Portfolio of Rahul Prajapati, DevOps / Site Reliability Engineer.
Live at **https://webvortexx.github.io/portfolio/**.

Plain HTML and CSS with a small, optional script. No framework and no build step; nothing loads from a CDN.

## Run locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Structure

| Path | What it is |
|---|---|
| `index.html` | The portfolio page |
| `resume.html` | Résumé, styled for A4 print |
| `resume.pdf` | PDF made from `resume.html` |
| `css/style.css` | All styles; design tokens at the top |
| `js/fx.js` | Procedural canvas grass (hero, project cards, contact) and the monitoring waveform; pauses off-screen and respects reduced motion |
| `js/main.js` | Live IST clock, mobile menu, copy-email, fade-in and nav highlight (the page works without it) |
| `fonts/` | Space Grotesk, Space Grotesk, Inter and JetBrains Mono, self-hosted |
| `404.html`, `sitemap.xml`, `og.png` | Hosting and sharing |

## Update the résumé PDF

After editing `resume.html`, regenerate the PDF with headless Edge or Chrome:

```sh
msedge --headless=new --no-pdf-header-footer --print-to-pdf=resume.pdf resume.html
```

## Credits

Fonts: [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), SIL Open Font License, via Fontsource.
