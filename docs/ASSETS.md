# Generated assets

Reference notes on the art/audio assets in `public/` — how they were
made, and how to regenerate or extend them. Kept out of `public/` itself
so this doesn't get deployed as part of the live site.

## Favicon (`public/favicon.png`)

Square PNG, ~128–512px (downsamples fine to a browser tab's ~16–32px).

> Minimalist flat vector logo icon, a bold serif letter "M" centered in a
> rounded square badge, warm cream background (#f1ece0), dark near-black
> letterform (#201c14), a single small terracotta-red accent mark (#b5342a)
> — a dot, underline, or corner flourish, your choice — Fraunces/Georgia-style
> serif typeface, extremely simple and high-contrast, no gradients, no
> drop shadows, no photorealism, no fine detail, must read clearly as a
> tiny 16×16px browser favicon, clean geometric badge shape, square canvas

Favicons are viewed at ~16–32px, so anything photographic or detailed
turns to mud at that size — it needs to be one bold, simple shape. This
leans on the same serif "M" that anchors the "Momentum" wordmark in the
header, and the cream/ink/terracotta colors match the app's
`--color-paper` / `--color-ink` / `--color-accent` theme tokens exactly.

## Landing page images (`public/landing/`)

Until `hero.jpg` / `secondary.jpg` exist, the landing page shows a
plain textured placeholder in their place (see `ImageWithFallback`).

**`hero.jpg`** (top hero section, ~1200×1400px or taller):

> Editorial documentary photograph, warm early morning light, a
> person lacing up running shoes on a stone doorstep, muted warm
> cream and terracotta color grade, grainy 35mm film texture, shallow
> depth of field, minimalist composition with soft negative space,
> no text, no logos, no watermarks

**`secondary.jpg`** ("five minutes a day" section, ~1600×1000px):

> Editorial still-life photograph, an open leather journal with a
> pen resting beside a cup of coffee on a wooden desk, warm cream and
> terracotta tones, soft natural window light, grainy 35mm film
> texture, minimalist styling, no text, no logos, no watermarks

Both are written to match the app's "newspaper" editorial aesthetic —
desaturated, warm, documentary-style photography rather than glossy
stock-photo look. Any AI image generator works; keep the "warm cream
and terracotta, grainy film, no text" styling language if you adjust
the subject.

## Sound effects (`public/sounds/`)

The app silently does nothing if a file is missing, so these can be
added one at a time. Keep each short (well under a second) and quiet —
they play at 40% volume already.

| File | Used for | Feel |
|---|---|---|
| `page-turn.mp3` | Switching between Dashboard / Habits / Goals / Insights / Calendar | A single page-turn from a book — soft paper riffle, ~0.3–0.6s |
| `click.mp3` | Opening the add/edit habit or goal modal | A light, short UI click/tap, ~0.1–0.2s |
| `check.mp3` | Marking a habit done for the day | A small satisfying "success" chime/pop, ~0.2–0.4s |
| `bell.mp3` | Opening the notifications dropdown | A soft bell/chime, ~0.2–0.5s |

Extensions matter — the code looks for these exact filenames
(`src/lib/sound.ts`), so swapping a file's extension means updating
the code to match.

Free, properly-licensed sources: [Mixkit](https://mixkit.co/free-sound-effects/)
(no attribution required), [Pixabay](https://pixabay.com/sound-effects/)
(CC0/royalty-free), [Freesound.org](https://freesound.org/) (filter by
CC0 license).
