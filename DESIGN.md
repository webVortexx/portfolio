# DESIGN.md

The single source of truth for how this site looks and why. If the CSS drifts from this file, this file wins.

## Discovery

- **Artifact:** personal portfolio for a DevOps / Site Reliability Engineer.
- **Audience:** recruiters and engineering managers deciding quickly whether to talk; engineers who want proof of real infrastructure work.
- **Primary action:** read one project, then email.
- **Brief from Rahul:** "not too fancy, but not too simple". Personal, first person, no buzzwords.
- **Adjectives:** clear, precise, confident, calm.
- **Essence:** clean, with drawings.

## How we got here (Dec 2026)

Fifteen directions were mocked up on a canvas (bento tiles, server rack, engineering drawing, type poster, newspaper, status page, meadow, notebook, truck art, record sleeve, night sky, receipt, light tiles, clean with drawings, calm meadow). Rahul picked **N, "Clean, with drawings"**. An earlier full build as a metro map was rejected (he didn't want a railway theme).

## Aesthetic commitment

A clean white page with generous space and black rules. The one touch of character is the **drawings**: every project sits next to the architecture sketch I'd draw on a whiteboard if asked how it works. They are content, not decoration: they show system-design skill.

**Signature move:** the whiteboard drawings, with the box that matters most outlined in the accent colour.

## Typography

| Role | Face |
|---|---|
| Headings and body | Instrument Sans 400 / 500 / 600 / 700 |
| Meta lines, tool lists, diagram labels | IBM Plex Mono 400 / 500 |

Body 17px. Headline sizes are fluid (`clamp`); headings tightened to about -0.025em to -0.035em.

## Colour

| Token | Value | Role |
|---|---|---|
| `--bg` | #ffffff | page |
| `--panel` | #f6f7f5 | drawing panels, hover |
| `--ink` | #15171a | headings, rules, diagram strokes |
| `--text` | #2b2f35 | body copy |
| `--muted` | #5f646d | meta, labels |
| `--rule` | #e4e5e2 | light separators |
| `--accent` | #c9381e | primary button, links on hover, highlighted diagram box |

One accent only, used sparingly. Accent passes AA on white for text and buttons.

## Tokens

- Spacing: 8, 16, 24, 32, 56, 96.
- Radius: 6px on buttons and panels. Nothing rounder.
- Edges: 1px ink rules between projects and sections, light rules inside. No shadows.
- Motion: none beyond hover colour; smooth scroll only without reduced motion.

## Craft decisions

- **Layout:** intro with a facts column; projects as two-column rows (text, drawing) that stack under 960px; "Also" in three columns; experience with certifications beside it; tools as a table; contact with a large question as the heading.
- **Drawings:** inline SVG, `viewBox` 560 wide, mono 14px labels, 1.5px strokes, arrowheads from one shared marker, accent box via `<g class="hot">`. Each has `role="img"` and an `aria-label` that says what it shows. Under 420px a drawing scrolls sideways inside its panel rather than shrinking text.
- **Disclosure:** "How I built it" is a native `<details>` (Problem, What I did, Result).
- **Accessibility:** skip link, visible focus, real buttons and links, AA contrast, targets at least 34px.

## Slop audit

No gradients or glows, no card grid, no numbered sections, no stat row, no scroll-reveal animation, no pill eyebrows, no icon tiles, one accent colour, not Inter / Space Grotesk.

## Changelog

- 2026-12-14: Rebuilt as "Clean, with drawings" (direction N). Replaces the metro map.
- 2026-12-13: Metro network map (rejected).
