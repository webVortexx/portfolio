# portfolio

Portfolio of Rahul Prajapati, DevOps / Site Reliability Engineer.
Live at **https://webvortexx.github.io/portfolio/**.

The home page is a metro-style network map of my work. Each line is one area (career, Oracle Cloud, Kubernetes and GitOps, monitoring, my own projects). Each station opens the story of one project. Below the map, the same content is listed line by line as strip maps, so everything is readable without the map or without JavaScript.

Plain HTML, CSS and one small script. No framework, no build step, nothing loaded from a CDN. Design decisions and tokens are recorded in [DESIGN.md](DESIGN.md).

## Run locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Structure

| Path | What it is |
|---|---|
| `index.html` | The map, the station index, tools, certifications and contact |
| `css/site.css` | All styles; tokens at the top |
| `js/map.js` | Station sheet (opens a stop over the map, with previous/next along the line), legend highlighting, copy email |
| `resume.html` | Résumé, styled for A4 print |
| `resume.pdf` | PDF made from `resume.html` |
| `fonts/` | Overpass, Atkinson Hyperlegible Next, Mukta (Devanagari), Overpass Mono; Inter and JetBrains Mono for the résumé |
| `404.html`, `sitemap.xml`, `og.png`, `favicon.svg` | Hosting and sharing |

## Adding a station

1. Add an `<article class="stop" id="s-…" data-line="…">` to the right line in the "All stations" section.
2. Add a station `<a class="stn" href="#s-…">` to the SVG map with its circle and label.
3. Add its id to that line's `stops` list at the top of `js/map.js`, so previous/next work.

## Update the résumé PDF

```sh
msedge --headless=new --no-pdf-header-footer --print-to-pdf=resume.pdf resume.html
```

## Credits

Fonts via Fontsource, all under the SIL Open Font License: [Overpass](https://overpassfont.org/), [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/), [Mukta](https://ektype.in/), Inter and JetBrains Mono.
