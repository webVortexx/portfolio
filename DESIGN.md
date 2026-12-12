# DESIGN.md

The single source of truth for how this site looks and why. If the CSS drifts from this file, this file wins.

## Discovery

- **Artifact:** personal portfolio for a DevOps / Site Reliability Engineer.
- **Audience:** recruiters and engineering managers deciding quickly whether to talk; engineers who want proof of real infrastructure work.
- **Primary action:** read one project, then email.
- **Adjectives:** precise, legible, connected, grounded, a little playful.
- **Essence:** a transit map of my work.
- **References studied (Dec 2026):** devdeepsaha.in (one-screen tiles that act as doors; the favourite), jos.gg, edmund.novyrix.com, ezradesmonds.my.id, ditom.me, fahed-khan.vercel.app, muhammadaamirmalik.com. Lesson taken: each commits to one idea that belongs to its owner. Nothing is copied.

## Aesthetic commitment

Borrowed system: **a bilingual metro network map**, as printed for Delhi NCR. Infrastructure people think in topology, and Gurugram is where I live and work, so the form is both personal and clarifying.

- Lines are areas of work, each with its own colour.
- Stations are projects; interchanges are where work connects (Cubastion, FluxCD).
- The page is one map you explore by clicking stations, with the full content also listed line by line underneath (as in-train strip maps).

Candidates considered: a control-room tile grid (closest to the favourite reference, but tiles are now a template); a giant-name minimal page (too close to two references). The map won because it is the only one that is specific to this person and this job.

**Refused category default:** hero, about, project cards, skills, contact, stacked in a centred column.

## Signature move

The **"You are here"** marker at Cubastion, with a dotted **proposed extension** of the Career line to a station called **"Your team?"**, which is the contact link.

## Typography

| Role | Face | Why |
|---|---|---|
| Signs, headings, map labels | Overpass 500 / 700 / 800 | Descends from Highway Gothic road signage |
| Body | Atkinson Hyperlegible Next 400 / 700 | Built for legibility, suits wayfinding |
| Devanagari | Mukta 600 | Bilingual name and Gurugram, like station signs |
| Code / tool lists | Overpass Mono 500 | Same family as the signs |

Scale: base 17px, ratio 1.25 (13.6, 17, 21.25, 26.5, 33, 41.5, 52). Wide screens size the title by container width (cqw) so it scales with the map.

## Colour

| Token | Value | Role |
|---|---|---|
| `--paper` | #fcfcfb | page |
| `--surface` | #f1f2ef | hover, highlight |
| `--ink` | #16181c | text, frame, sign bar, interchanges |
| `--muted` | #596170 | secondary text |
| `--rule` | #d9dbde | hairlines |
| `--career` | #f2b200 | Career line; also the contact band and primary button |
| `--oracle` | #d8352a | Oracle Cloud line |
| `--k8s` | #cc3378 | Kubernetes & GitOps line |
| `--mon` | #0e8a55 | Monitoring line |
| `--own` | #1f63cc | My own projects line |

Neutral ink and paper carry about 60%, line colours appear only as lines, dots and swatches, and yellow is the one accent used on surfaces. No violet, no gradients.

## Tokens

- Spacing base 8: 8, 16, 24, 32, 48, 72, 112. Tight inside a stop, generous between lines and sections.
- Radius: 4px for frames and buttons, pill only for line swatches and small buttons.
- Edges: a 2px ink rule (map frame, sheet edge, section dividers). No drop shadows anywhere.
- Motion: 160ms ease-out for hover, 240ms slide for the sheet, `cubic-bezier(.2,.8,.2,1)`. Reduced motion swaps the slide for a fade.

## Craft decisions

- **Layout:** on wide frames the title sits in the map's empty north-west corner; the key runs along the bottom edge with "Not to scale". Under 980px the map scrolls sideways, starting centred on the interchange, and the strip maps carry the content.
- **Components:** stations are real links (keyboard focusable, visible focus, underline on hover). The station sheet is a native `<dialog>` with Close, Esc, backdrop click and previous/next along the line. Legend buttons highlight one line on hover or focus and pin it on click (`aria-pressed`).
- **Imagery:** none. The map is the image.
- **Accessibility:** WCAG AA contrast for text; yellow is never used for text on white; line colour is never the only signal (every station is labelled); targets at least 32px; skip link; reduced motion honoured.

## Slop audit (Dec 2026)

Checked against the frontend-design-deslop checklist: no Inter/Space Grotesk as the main face, no indigo, no gradients or glows, no card grid, no numbered sections, no stat triptych, no scroll-reveal, no fake pulsing status, no side-tab borders, no shadows. Bare-structure check: with colour stripped the page is still a map plus a route index, not a hero-and-cards template.

## Changelog

- 2026-12-13: Site rebuilt from scratch as a network map. Replaces the cobalt hero with procedural grass.
