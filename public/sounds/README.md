# Sound effects

Drop these files into this folder (`public/sounds/`) with these exact
names (including extension). The app references them by path and
silently does nothing if a file is missing, so you can add them one
at a time.

| File | Used for | Feel |
|---|---|---|
| `page-turn.mp3` | Switching between Dashboard / Habits / Goals / Insights / Calendar | A single page-turn from a book — soft paper riffle, ~0.3–0.6s |
| `click.mp3` | Opening the add/edit habit or goal modal | A light, short UI click/tap, ~0.1–0.2s |
| `check.mp3` | Marking a habit done for the day | A small satisfying "success" chime/pop, ~0.2–0.4s |
| `bell.mp3` | Opening the notifications dropdown | A soft bell/chime, ~0.2–0.5s |

Keep each file short (well under a second) and quiet — they play at
40% volume already, but a long or loud sample will still feel
intrusive on repeated clicks.

Extensions matter: the code looks for these exact filenames, so
swapping a file's extension means updating `src/lib/sound.ts` to
match.

## Where to get free, properly-licensed sound effects

- **[Mixkit — Free Sound Effects](https://mixkit.co/free-sound-effects/)** —
  no attribution required, browse "Page turn", "Click", "Notification"/"Success", "Bell".
- **[Pixabay Sound Effects](https://pixabay.com/sound-effects/)** — CC0/royalty-free,
  search "page flip", "click", "achievement"/"ding", "bell".
- **[Freesound.org](https://freesound.org/)** — huge library; filter by
  **CC0** license to avoid attribution requirements.

Download, rename to match the table above, and drop the files here. A
page reload picks them up immediately — no rebuild needed in dev.
