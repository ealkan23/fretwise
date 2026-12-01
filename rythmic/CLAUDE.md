# Rythmic

A rhythm and drum-machine trainer played on sixteen pads (Native Instruments Maschine MK3), or on the computer keyboard. A fork of Fretwise (`src/fretwise.html`, 1 Dec 2026): the same hall, engine, level pages, unlock rules, statistics, goals and master, with only Bongi and the player in the hall. Single file, no build step, no framework, no vendored code. The user's spelling of the name is **Rythmic**: never "correct" it.

Read `docs/brief-framework.md` (the brief this was built from) before changing the structure. Ideas discussed and not built go into `IDEAS.md` (this folder) in the same turn.

## Where things are
- **Live:** https://ealkan23.github.io/fretwise/rythmic/ . The root workflow `.github/workflows/pages.yml` copies `rythmic/index.html`, `rythmic/art/` and `rythmic/piano/` to `_site/rythmic/` and puts the commit into `const BUILD='dev'` on every push to `main`. Deploying = commit + `git push`. Check what is live: `curl -s https://ealkan23.github.io/fretwise/rythmic/ | grep -o "const BUILD='[^']*'"`.
- **The folder** (nothing in it loads anything from outside it): `index.html` (THE SOURCE: style, markup, one script) · `art/` (castle-hall.webp, masters/rhythm.png, masters/player.png) · `piano/` (the click's and the band's samples) · `tests/` · `build.py` → `dist/rythmic.html` (offline single file, git-ignored) · `docs/` · `material/` (the user's song files and books: git-ignored, never commit, never publish).
- **Serve:** `python3 -m http.server 8778 --directory rythmic` → http://localhost:8778/ (the live layout; localhost is a secure page, so Web MIDI works there).
- **Storage** (the same site as Fretwise, so every name differs): localStorage `rythmic-v1` (the store), `rythmic-ai-key`, `rythmic-talks`; IndexedDB `rythmic-log` (the archive, `LOGDB`), `rythmic-fix` (the fix list). Rythmic never reads or writes a Fretwise name; `grep -c fretwise rythmic/index.html` must print 0. **Fretwise's rules about data apply here**: no cap that drops practice data without archiving it, a migration for every reorder of a ladder, a snapshot before a big change.

## Checks before every commit
```
node rythmic/tests/extract.js && node --check rythmic/tests/rw.js && node rythmic/tests/sweep.js      # bad 0, twice
.venv/bin/python rythmic/tests/pages_check.py                                                        # all ok (also proves fretwise-v1 is untouched)
.venv/bin/python rythmic/tests/start.py <game:levels the change touched>                            # no page error; look at rythmic/tests/out/
node tests/extract.js && node tests/sweep.js && .venv/bin/python tests/pages_check.py                # Fretwise untouched: bad 0, all ok
python3 rythmic/build.py
grep -c fretwise rythmic/index.html                                                                  # 0
```
Every browser test runs headless and muted. Web MIDI does not exist in headless Chrome: code must tolerate its absence.
- `tests/sweep.js`: the app's core half (before the VIEWS marker) evaluated in node, then the checks. The checks are plain code inside `function BODY(){…}` (never called; its text is evaluated after the app script, in the same scope), so they need no escaping. It starts with a pruned copy of Fretwise's general loop and the blocks of the kept games (`GMSW` tap matching, `RDSW` Rhythm Dictation, `RBB` Reading Rhythm's order and grid levels, the road-map charts, Aksak, the notes and registries), then Rythmic's own blocks.
- `tests/pages_check.py`: every page, level page (with its Details), notes and statistics page on a blank store and on a made-up store (rounds of Rhythm Theory and Rhythm Dictation, a Pulse & Feel session tapped by a simulated player); fails on a page error, NaN or undefined; puts a `fretwise-v1` value in the browser first and fails if it changes or a `fretwise-*` database appears.
- `tests/start.py game:1,3-5 …`: starts levels, a screenshot each to `tests/out/`.

## Architecture (after pruning)
The same order as Fretwise: music core → drawing → piano and the click → rhythm notation and the tap engine (`rhySVG`, `tapBegin`, `tapGrade`) → the generators of the seven kept games → `GAMES`, `CATS` (rhythm only) → registries (`STD`, `BADGE`, `COURSE`, `SHORTN`, `STYLE`, `GSTD`, `LEVEL_NOTES`) → store (`STORE`, `G()`, `blank()`) → engine (`pickQ`, `start`, `answer`, `finish`) → the continuous sessions (`grooveStart`, `grooveGo`, `grooveMatch`, `grooveLoop`, `grooveRecord`, `grooveEnd`, `GR`, `GRV`) → statistics and archive (`LOGDB`) → goals (`GOALS`, `GOAL_KEYS`, `GOAL_WHY`, `PATH`/`SKILLS` derived from them) → `LESSON_NOTES` → `/* ============ VIEWS ============ */` → hall (`vHub`, `CASTLE`), master (`MASTERS.rhythm`, `PLAYER`), level page (`vLobby`, `setupHTML`, `lvMeter`), play, results, stats, overview, metronome (`vMetro`, `MET_DRUMS`), fix list (`FIXDB`), the masters' AI talk (`AI`, `aiSystem`, `chatSystem`) → event handlers (one delegated click handler on `data-act`).
- **Marked blocks kept**: `/*RD_BEGIN*/ … /*RD_END*/` (Rhythm Dictation's generator).
- **`G()`** sets a game's defaults and calls `openAllSync`. A Rythmic store starts blank: there are no migrations. **The first reorder of a ladder will be `REORDERS1`, flag `r1`**, run in `G()` through `migrateReorder` (kept for it).
- **"All levels open" is on by default** for a new store (`openAllSync`: `STORE.oa1`); the switch on Overview turns it off. A game's own opened list is kept in `g.unl0`.
- **Removed from the fork**: every other game and its notes, generators and data; the microphone and every detector (Basic Pitch, YIN, the strum grader, bends); the tuner, the recorder, the musical checkups, the vamp room, the Reference page, the YouTube Notes and Combined Notes, the YoutubeNotes tab, the claude.ai cloud sync (progress is saved in this browser only), Comping (guitar chords), the style badges blues and rock. How it was pruned: a parser removed every top-level declaration no longer referenced (repeated to a fixpoint) after the other games' entries were taken out of `GAMES` and every table keyed by game or section; a second pass proved no name is referenced that is no longer declared.

## Left in, probably unused
Engine pieces no kept game reaches today, kept because they are part of the shared engine or cheap: the answer kinds `multi`, `fret`, `pc`, `letters`, `spell` (with `fretSVG`, `neckSVG`, `huntGrade`, `spellKey`, `spCheck`; the kept games ask `tap`, `choices` and `rhywrite` only) · dead branches on `q.ui==='mic'` in `perfLog` and the answer page (`takeCents`, `shareTxt`) · `CONTOUR_GAMES`, `lineFlags`, `VOICE_GAMES` (empty) · `PLAY_GAMES`, `HAT_GAMES`, `VAMP_ON` (empty) · the session runner and plan (`PLAN` empty, `runStart`) · `BP` (a stub object), `MIC_FLOOR`, `LAST_TAKE` · `FORMS`, `chord()`, `scale()` (the band and notes may read them) · comparisons with ids of removed games (always false) · CSS of shared widgets.

## Not verified
Nothing has been played on real pads. No sound has been listened to.
