# Brief: Rythmic, the framework draft

Written 1 Dec 2026 for the session that builds it. The user's pad controller (Native Instruments Maschine MK3) arrives on 2 Dec 2026; he wants a working draft he can plug into and build on. Read this whole brief before touching a file. Where it cannot be done as written, stop and ask the user; do not improvise a different design.

## 0. What you are building, in one paragraph

**Rythmic** (the user's spelling: keep it, never "correct" it) is a second app in this repo: a rhythm and drum-machine trainer played on sixteen pads. It is a **fork of Fretwise** (`src/fretwise.html`): the same hall, the same engine, the same level pages, unlock rules, statistics, goals and master, with only Bongi and the player in the hall. It contains (a) copies of Bongi's rhythm games, changed so they can be played on pads, (b) a pad input layer with a setup and test page, (c) three new games at entry level only. It must not mix with Fretwise: its own folder, its own storage names, its own tests, its own instructions file, so the folder can later be moved to a repository of its own.

The curriculum behind it is recorded in the root `IDEAS.md` (entry "A pad controller for Bongi's games; finger drumming") and `rythmic/docs/resources.md`. Read both. **Most of that curriculum is NOT in this build** (section 9).

## 1. Rules of the work

1. **Reuse, do not rewrite.** Everything Fretwise already has is copied and adapted. New code is written only for what section 5 and 7 call new. If you are about to write a function that draws rhythm, runs a session, stores an answer, draws a level row, a chart, a goal page or a master, stop: it exists; find it.
2. **Do not overbuild.** Build exactly the levels listed. They are provisional and will be replaced when the user supplies textbooks and song files. No extra levels, kits, games, options or pages.
3. **Fretwise is not to be changed**, with three exceptions listed in section 8. After your work `node tests/extract.js && node tests/sweep.js` (bad 0) and `.venv/bin/python tests/pages_check.py` (all ok) must still pass at the repo root.
4. **Never read `src/fretwise.html` whole** (24,146 lines, 4.6 MB). Use grep and line ranges. Make the fork with `cp` and prune with small scripted edits, checking after each (section 3).
5. **Every browser test runs headless and muted** (`--mute-audio`), as the existing tests do. Web MIDI does not exist in headless Chrome: all code must tolerate its absence.
6. **Nothing is verified on real pads** until the user has played it. Say so in your report; never write that the pads "work".
7. Four phases, A to D. After each: the checks of section 10, then commit and push to `main` (the user authorises this; pushing publishes the site), then confirm the live build id. Tag the starting point first: `git tag v-2026-12-02-before-rythmic` (local).
8. Texts shown to the user follow the house rules in the root `CLAUDE.md`: plain words, no em dashes, scale degrees as numbers, no talk of code.
9. Sounds: you cannot hear. Every sound you make is unjudged; say so.

## 2. Layout of the folder (everything Rythmic lives under `rythmic/`)

```
rythmic/index.html        the app: one file, as Fretwise is (style, markup, one script). THE SOURCE. Edit this.
rythmic/art/              castle-hall.webp, masters/rhythm.png, masters/player.png  (copies from art/)
rythmic/piano/            copy of piano/ (the click's and the band's samples; Rhythm Dictation plays them)
rythmic/tests/            extract.js, sweep.js, pages_check.py, start.py, pad_player.py, out/ (git-ignored)
rythmic/build.py          makes rythmic/dist/rythmic.html (offline single file; copy of build.py without the vendor part)
rythmic/CLAUDE.md         Rythmic's own instructions (section 8). Short. Written fresh.
rythmic/IDEAS.md          ideas discussed and not built, for Rythmic, from now on
rythmic/docs/             this brief, resources.md
rythmic/material/         the user's song files and books (git-ignored; already exists; never publish, never commit)
```

- The source is `rythmic/index.html`, not `rythmic/src/…`, on purpose: serving the folder (`python3 -m http.server 8778 --directory rythmic`) gives exactly the live layout (the page with `art/` and `piano/` beside it), and `localhost` is a secure page, so Web MIDI works there.
- Copies, not links: no file in `rythmic/` may load anything from outside `rythmic/`.
- No `vendor/` (no microphone, no Basic Pitch in Rythmic).
- **Published at** `https://ealkan23.github.io/fretwise/rythmic/`. In `.github/workflows/pages.yml`, extend the copy step with: `mkdir -p _site/rythmic && cp rythmic/index.html _site/rythmic/index.html && cp -r rythmic/art _site/rythmic/art && cp -r rythmic/piano _site/rythmic/piano`, and run the existing `BUILD` substitution on `_site/rythmic/index.html` too (keep `const BUILD='dev'` in the fork). Nothing else of `rythmic/` is published.

### Storage: same site, so every name must differ
Rythmic is served from the same origin as Fretwise, so they share the browser's storage. Rename every one of these in the fork and check with grep that the string `fretwise` no longer occurs in `rythmic/index.html` (comments included):

| Fretwise | Rythmic |
|---|---|
| localStorage `fretwise-v1` | `rythmic-v1` |
| IndexedDB `fretwise-fix` | `rythmic-fix` |
| IndexedDB `fretwise-log` | `rythmic-log` |
| localStorage `fretwise-ai-key`, `fretwise-talks` | `rythmic-ai-key`, `rythmic-talks` |
| IndexedDB `fretwise-checkups` | removed with the checkups |

Rythmic never reads or writes a Fretwise name. **No progress is imported from Fretwise in this build** (the user's Bongi progress stays in Fretwise; see section 9).

## 3. Phase A: the fork, pruned, published

### A1. Fork and switch off
1. `cp src/fretwise.html rythmic/index.html`; copy the art and piano files; rename the storage names; title and header "Rythmic".
2. Keep these games, removing every other entry of `GAMES`: `pulse`, `twohands`, `aksak`, `rhyread`, `rhytheory`, `rhydict`, `jazzrhy`. **`comping` is removed** (it is guitar chords).
3. `CATS`: only `rhythm`. `MASTERS`: only `rhythm` (Bongi, sprite `rhythm`, the pose sheet he has now; a sheet for his second form comes later from the user). `PLAYER` stays. `VOICE`, `OWN`, `ADV`, `MASTER_LINES` and any other per-master table: only the rhythm entry.
4. The hall (`vHub`, `hubLayout`, `CASTLE`): unchanged image and animation, Bongi and the player only, at their present positions.
5. Remove with their views, actions, nav entries and CSS: the YoutubeNotes tab and all YouTube Notes and Combined Notes (`YT_NOTES`, `YTG`, `CMB` blocks), the tuner, the microphone check and recorder, musical checkups, the vamp room, the reference page, the retired claude.ai cloud sync (`initCloud`, `window.claude`), the style badges that no kept game has.
6. Keep, working: the hall, the master page with the game cards, level pages with the side panel, the rungs and their meters, the Details notes, lesson cards and the full-notes page with the highlighter, the continuous session engine with count-in, clean start, tempo advice per level, the page that stands still and the scrolling staff, the timing trace, held lengths, the band and hi-hat backing, round games with Endless, the statistics page, Overview (time per day, answers per day, "all levels open", export and import of progress), the Goals tab (tree and goal pages), the Metronome tab, the fix list, the archive (`LOGDB`), the companion beside a round, the masters' AI talk and "Ask the master", course and kind badges.
7. **The microphone is removed from Rythmic.** No `getUserMedia`, no pitch or onset detection is reachable. What the microphone did for the tap games is done by pads (section 5).
8. **"All levels open" is on by default** for a new Rythmic store (`STORE.openAll`), because the user has already worked through many of these levels in Fretwise. The switch on Overview still turns it off.

### A2. Prune
The fork carries about 4 MB that belongs to other games. Remove it, in this order, running `node --check` on the extracted script and loading the page headless after each step:
1. The marked blocks of other games: `OSJ`, `SL`, `CC`, `E3`, `E4`, `T2`, `T3`, `OSJN`, `SLN`, `YT_NOTES`, `YTG` (with `YTGA_E`), `CMB` (with `CMB_CH`). Keep `RD` (Rhythm Dictation).
2. `LESSON_NOTES.<game>` statements, `LEVEL_NOTES`, `LESSONS`, `LOBBY_NOTES`, `STD`, `GSTD`, `BADGE`, `COURSE`, `SHORTN`, `STYLE` entries of removed games.
3. The generators and data only removed games use (the fretboard, staff-reading, chord, scale, ear, voicing, improvising code; the drop-2 sheet; `TUNES` unless a kept game reads it; `FORMS` unless the kept games or the band read them, in which case keep).
4. The detector and microphone code (`BP`, `bpAnalyse`, `startListening`, `micGrade*`, the strum grader, bends).
5. In `G()`: every one-off migration, `MERGES`, every `REORDERS*` table, `PL_REC`, `moveReading`, `moveDictation`, `mergeHunt` and the flags they set. A Rythmic store starts blank and has no history to migrate. **Keep `migrateReorder` itself** and `openAllSync`, with one comment saying the first reorder in Rythmic will be `REORDERS1`, flag `r1`.
6. `GOALS`, `GOAL_WHY`: replaced in phase D; until then leave the Goals tab showing an empty tree without an error.

Rule for pruning: delete only what you have shown to be unreachable (grep for every use). When unsure, keep it and list it in `rythmic/CLAUDE.md` under "Left in, probably unused". A guide, not a gate: the pruned file should be roughly 1 to 1.5 MB; over 2 MB means other games' material is still in.

### A3. Tests for the fork
- `rythmic/tests/extract.js` (writes `rythmic/tests/rw.js`) and `rythmic/tests/sweep.js`: a pruned copy of the root sweep. Keep the general loop and every block about the kept games (tap matching `GMSW`, the Reading Rhythm blocks `RBB`, Rhythm Dictation `RDSW`, the road-map charts, Aksak, Two Hands, the notes checks). Delete blocks about removed games. It must print `bad 0`.
- `rythmic/tests/pages_check.py`: every page, level page, notes page and statistics page rendered on a blank store and on a made-up store with answers in three games; fails on a page error, `NaN` or `undefined`.
- `rythmic/tests/start.py game:levels…`: starts levels headless and muted, screenshot to `rythmic/tests/out/`, fails on a page error.

**End of phase A**: the seven games play on the computer keyboard exactly as in Fretwise, at the Rythmic URL, with nothing of Fretwise's storage touched (prove it: load Rythmic headless on a profile that holds a `fretwise-v1` value and show the value is byte-identical afterwards).

## 4. Phase B: pads

### B1. The pad layer (new code; block `/*PAD_BEGIN*/ … /*PAD_END*/` in the core half, before the VIEWS marker)
- `PADS`: Web MIDI state. `padInit()` asks `navigator.requestMIDIAccess()` (no sysex) when the Pads page is opened or a session starts in pads mode; listens on every input; survives a device being unplugged and plugged in (`onstatechange`). No MIDI available: one plain sentence on the Pads page, nothing breaks.
- **One entry point for a press and a release, used by real MIDI and by the tests**: `padPress(pad, vel, t)` and `padRelease(pad, t)`. `pad` is 1 to 16, pad 1 bottom left, pad 16 top right, rows of four (the MK3's own numbering). `vel` 1 to 127. `t` is the MIDI event's `timeStamp` (the same clock as `performance.now()`), not the time the handler ran.
- **Note to pad map**: `STORE.pads.map` (note number → pad). Default: notes 36 to 51 are pads 1 to 16. The Pads page has "Learn the pads": it asks for pad 1 to 16 in turn and stores the note each sends. A note-on with velocity 0 is a release.
- **The layout** (`PAD_LAYOUT`, one table, the only place it is defined; provisional until the user has tried it):

| Row (top to bottom) | Col 1 | Col 2 | Col 3 | Col 4 |
|---|---|---|---|---|
| pads 13 to 16 | Crash `X` | Tom high `T1` | Tom low `T2` | Ride `D` |
| pads 9 to 12 | Open hat `O` | Clap `P` | Rim `R` | Open hat `O` |
| pads 5 to 8 | Closed hat `C` | Snare `S` | Snare `S` | Closed hat `C` |
| pads 1 to 4 | Shaker `A` | Kick `K` | Kick `K` | Cowbell `B` |

  A voice may sit on two pads; a hit on either counts for that voice. **The hand of a pad is its column**: columns 1 and 2 are the left hand, 3 and 4 the right.
- **Computer keys as pads** (so everything can be played and tested without the device): `z x c v` = pads 1 to 4, `a s d f` = 5 to 8, `q w e r` = 9 to 12, `1 2 3 4` = 13 to 16, velocity 100, with Shift 40. Active only inside a session of Grooves or Hands and on the Pads page; they must not collide with the shortcuts of other screens (the rhythm writer uses letters).
- **The kit** (`KIT`): the twelve voices above as audio buffers, rendered once when sound is first needed, from the Metronome's synthesised drums (`MET_DRUMS`, `metDrum`: make its voice recipes able to draw into an `OfflineAudioContext`; add the voices it lacks in the same manner). **One kit only**, kept as `KITS.m1` so another can be added later. A press plays its voice at once (`start()` with no delay) on the app's one audio context (`Piano.ac()`), loudness from velocity; a closed hat cuts a ringing open hat.
- **Audio settings** (`STORE.audio = {hint, rate}`): the app's audio context is created with them (`latencyHint`: `'interactive'` by default, or `0`; `sampleRate`: default, or 48000). Changed on the Pads page; applied at the next page load (say so there). The existing correction of taps by the reported output latency (`outLat()`) stays as it is and applies to pad presses.

### B2. The Pads page (nav tab "Pads", view `pads`)
The page the user opens first when the device arrives. Sections, each small:
1. **Connection**: whether the page is a secure context, whether MIDI is available, the inputs and outputs by name, and how to put the MK3 into MIDI mode. Look the steps up in Native Instruments' manual on the web; print them with "from the manual, confirm on your device". Do not write them from memory.
2. **Last hits**: for each press the note number, pad, velocity, and the lag in ms between the event's time stamp and the handler.
3. **The layout** drawn as a 4 by 4 grid with each pad's voice; a pad flashes and sounds when hit; "Learn the pads".
4. **Delay**: for each of the settings (`interactive`, `0`; default rate, 48 kHz) the context's `baseLatency` and `outputLatency`, measured on a temporary context that has played half a second of silence; the setting in use marked; buttons to choose one. State plainly on the page that the delay from a hit to its sound is the MIDI lag plus the output delay shown, and that the app cannot measure the pad's own scan time or the headphones. If the browser can list audio outputs and switch to one (`setSinkId` on the context), offer the choice; if not, one sentence telling the user to choose the MK3 as the system output and use wired headphones.
5. **Loudness**: the velocities of the last 32 hits as bars, with their lowest, median and highest. The thresholds of section 5 are shown beside them.
6. **Pad lights (a test only)**: choose an output, press a button, and the page sends a note-on, then a note-off, for the chosen pad's note. A line asks the user to report whether the pad lit. No game uses lights in this build.

**End of phase B**: the Pads page works headless without MIDI (no error), and with simulated calls of `padPress` it shows hits, flashes and schedules sound. Commit, push: this must be live before the device arrives.

## 5. Phase C: Bongi's games on pads

Fretwise's rule "one input per game" stays, with **keys** in the place of the screen/keyboard and **pads** in the place of the guitar/microphone:
- Keep the internal names; do not rename them in this build (it would touch hundreds of places): `opts.tapMic` true now means **answered on pads**, `guitarMode(gid)` true means pads mode, a level flagged `mic:true` is **pads only**, the tags `'g'` / `'s'` and the double rows of a level (`dualMode`) mean pads and keys. Record this mapping in `rythmic/CLAUDE.md`. Every word shown to the user says "Keys" and "Pads" (the option "Answer with: Keys | Pads", the row labels, banners, "pads only").
- Default input: keys until a pad press has ever been received (`STORE.pads.seen`), then pads.
- In pads mode only pad presses answer; in keys mode only the keyboard. Wherever the fork started the microphone for `tapMic` (the continuous session's onset polling, `GR.noMic`, the round tap questions), feed pad presses instead.
- **Single-line games** (Pulse & Feel, Reading Rhythm, Aksak, Jazz Rhythm): any pad is a tap. Each press sounds its pad's voice (option "Pads make sound", on by default).
- **Two Hands**: gets a pads mode (Fretwise excludes it from `tapMic`: `guitarMode` and `grooveStart` test `x.hands`). A press with a pad in columns 1 and 2 is the left hand, columns 3 and 4 the right.
- **Held lengths** (Reading Rhythm, Jazz Rhythm): a pad's note-off is the release, as the key-up is today.
- **Accent levels** (Pulse & Feel 13 to 15, Reading Rhythm 29 to 31; microphone only in Fretwise): judged by velocity. Each matched hit stores its velocity where the onset level was stored; the accent measure is the mean velocity of the accented hits minus the mean of the others, and it must reach `VEL.acc`. Constants in one object, marked provisional, to be set on the user's own playing: `VEL = {acc: 25, ghost: 45, loud: 85, even: 20}`. These levels are pads only.
- Rhythm Theory and Rhythm Dictation are unchanged (screen).
- Texts of the seven games (descriptions, lesson cards, level notes, level-page notes, full notes): change only sentences that speak of the guitar, strumming, the microphone or the keys F and J where pads now apply. Do not rewrite anything else.

**The simulated pad player**, `rythmic/tests/pad_player.py game:level[:fault]`: headless and muted, it starts a level in pads mode and calls `padPress` / `padRelease` at the times the level expects (reading the expected hits from the running session, as Fretwise's simulated players did). It must show, for one level of each of the five tap games and one accent level: the right take runs clean to the unlock; with `:skip` (every eighth hit left out) the run breaks; with `:late` (every hit 120 ms late) no clean bar; on Two Hands `:swap` (hands exchanged) fails; on the accent level `:flat` (all velocities equal) does not meet the accent.

## 6. The step grid (new; used by phase D)

`gridSVG(pat, opts)` draws a pattern as a drum machine shows it: one row per voice (top to bottom: open hat, closed hat, clap, snare, kick; only the rows in use), one cell per step, sixteen steps a bar (or eight), every beat's four steps shaded as a group, the count above (1 e & a 2 e & a …), white paper and black ink as all notation in the app. A pattern is `{steps: 16, bars: 1|2, lanes: {K: 'x.......x.......', S: '....x.......x...', C: 'x.x.x.x.x.x.x.x.'}}` (`x` a hit, `.` nothing; one string per bar joined, 16 characters a bar). Options: `marks` (a result per cell: on time, off, missed, extra), `edit` (cells are buttons). Rhythm notation on a staff stays what Bongi's games use; **no drum staff in this build**.

## 7. Phase D: three new games, entry levels only

All three: `cat:'rhythm'`, in `GAMES` before Bongi's seven, in this order. Each needs the same registry entries as any Fretwise game (`COURSE`, `BADGE`, `STD`, `SHORTN`, `LESSONS`, `LOBBY_NOTES`, `LEVEL_NOTES`; adapt the sweep's "every game has…" checks). Item keys never contain a tempo.

### 7.1 Grooves (`grooves`, COURSE 101, life/core): five levels, continuous sessions
Played on the pads (or the pad keys), read from the step grid. It uses the continuous engine of the tap games. **Generalise the hands mechanism** of Two Hands: an expected hit carries a voice `v` (and, where a level says so, a hand `h`); a press carries the voice of its pad and the hand of its column; a press answers only expected hits of its voice (and hand). The page that stands still shows the grid in place of the staff: lines of two bars, the hit marks on the cells after the fact, the timing trace under each line. A pattern is held for eight bars, then the next is drawn (so the 24 clean bars that open a level are three patterns). Unlock, master standard and tempo advice as the tap games (`STD.grooves = {acc: .9, ab: 30}`).

| Level | Name | Pattern (16 steps: beat 1 = step 0, the "and" of 1 = step 2) | Tempo `tp` [low, high, start] |
|---|---|---|---|
| 1 | Kick and snare | Kick on steps 0 and 8, snare on 4 and 12. Second generator: the same with the kick also on one of 6, 10, 14 | 70, 100, 80 |
| 2 | Eighth-note hats | Level 1's first pattern with closed hats on every even step | 70, 100, 80 |
| 3 | Kick variations | Snare 4 and 12, closed hats on every even step; kick always on 0, plus one to three of the steps 6, 8, 10, 14 (never on a snare step) | 70, 100, 76 |
| 4 | Sixteenth-note hats | Closed hats on all sixteen steps; kick and snare as level 1, then as level 3 | 56, 84, 63 |
| 5 | Four on the floor | Kick on 0, 4, 8, 12; clap on 4 and 12. Then with the open hat on 2, 6, 10, 14. Then closed hats on 0, 4, 8, 12 and open hats on 2, 6, 10, 14 | 100, 126, 108 |

Each `tp` has a one-sentence reason, as the tap games have. Item keys `gv-<level>-<kick steps>-<hat code>`.

### 7.2 Hands (`hands`, COURSE 101, warm/support): three levels, continuous sessions
The same engine; here the hand matters (`h`).

| Level | Name | What is asked |
|---|---|---|
| 1 | Hand to hand, even | Closed hat, right pad and left pad in turn (R L R L): eighth notes, then sixteenths. The run's velocities must stay within `VEL.even` of their median for a bar to be clean (shown as a small bar over each cell) |
| 2 | Two fingers of one hand | Eighths, then sixteenths, on the right closed-hat pad only; then on the left only. The texts say to alternate index and middle finger and that the app cannot see fingers |
| 3 | One hand steady, the other moves | Steady eighth notes on one closed-hat pad; the other hand plays the snare from Two Hands' material for "A steady left, a reading right" (reuse its builders); then the hands exchanged |

Tempos 60 to 100, start 72 (level 2 sixteenths: 50 to 80, start 56).

### 7.3 Beat Lab (`beatlab`, COURSE 201, life/core): three levels, a round game on the screen
A new answer kind, `ui:'grid'`: the question shows an editable step grid; a click toggles a cell (a hat cell cycles nothing → closed → open); "Check" compares every cell with `q.answer`; the answer page shows both grids with the differing cells marked. Untimed (not a speed game). Unlock by the round rule as it stands (`NEED`, `PASS`); `STD.beatlab = {acc: .9}`.

| Level | Name | What is asked |
|---|---|---|
| 1 | Write the kick and snare you hear | A one-bar beat from Grooves 3 is played twice with the kit, after one bar of clicks; the hats are given on the grid, the kick and snare rows are empty, eight steps (eighth notes). Replay allowed, as in Rhythm Dictation |
| 2 | The hats | Kick and snare are given; write the hat row, sixteen steps: eighths, quarters, off-beats only, sixteenths, or eighths with one open hat on step 6 or 14 |
| 3 | Vary a beat | A beat from Grooves 2 or 3 is shown and heard; one instruction is given; edit the grid. The instructions, each applied by code to make the answer: move the kick on beat 3 to the "and" of 2 (only when step 8 has a kick and 6 has none) · add a kick on the "and" of 4 · take the hats down to quarter notes · double the hats to sixteenths · open the hat on the "and" of 4 · half-time: the snare moves to beat 3 alone (a kick there is removed) · four on the floor: the kick on every beat |

Item keys `bl-<level>-<pattern code>`, for level 3 `bl-3-<operation>-<pattern code>`.

### 7.4 Notes, goals
- **Grooves' full notes**: four short chapters, in the house style (the plain idea first, the figure, a tip; every figure drawn by `gridSVG` from data, nothing typed): (1) the grid: sixteen steps, how it relates to the counts the user knows from Reading Rhythm; (2) what each sound is for: kick the weight and anchor, snare or clap the answer on 2 and 4, closed hats the subdivision and energy, the open hat the lift, percussion the groove's identity, the crash the marker of a section; (3) the backbeat and its kick variations; (4) four on the floor. Hands and Beat Lab: a lesson card, level notes, and one chapter each. Adapt the sweep's notes check to that.
- **Goals** (`GOALS`; provisional): the tree, goal pages and their code are kept, but must work with any number of goals and stages (find every place that assumes five). Two goals:
  - `H` "Hold it down": stage 1 Touch and time: `hands 1`, `grooves 1`, `pulse 1–2` · stage 2 The backbeat: `grooves 2–3`, `hands 2–3`, `pulse 3–7` · stage 3 Sixteenths and the floor: `grooves 4–5`, `twohands 1–4`. Appendix: the rest of Pulse & Feel and Two Hands, Reading Rhythm, Jazz Rhythm, Aksak.
  - `T` "Take it down": stage 1: `rhytheory 1–3`, `rhydict 1–2`, `beatlab 1` · stage 2: `rhydict 3–4`, `beatlab 2–3`. Appendix: the rest of Rhythm Dictation and Rhythm Theory.
  - A `GOAL_WHY` entry for every step and three or four elements a goal, in plain words; adapt the sweep.

### 7.5 Checks of phase D
In `rythmic/tests/sweep.js`, a block for the new games: every Grooves pattern has its level's voices on the stated steps and no kick on a snare step; level 3 produces at least eight different bars; Hands' expected hits carry the stated hand; every Beat Lab question's answer passes its own check and one changed cell fails; every instruction of level 3 gives the stated cells; registries complete. Prove each check once by breaking the code. `pad_player.py` on every Grooves and Hands level: the right take unlocks; a take without the kick fails; on Hands 1 the hands exchanged fail and uneven velocities fail. `start.py` on all eleven new levels; one question of each Beat Lab level answered by clicking the page's own cells and marked right. Look at the screenshots.

## 8. Instructions files, and the three changes to Fretwise

- **`rythmic/CLAUDE.md`**, written fresh, short (aim under 300 lines): what Rythmic is, the folder, the live URL, the storage names, how to serve, test and publish, the architecture as it is after pruning (blocks and their markers), the input mapping of section 5, the pad layer, the layout table, the grid format, the three new games with their levels and item keys, the goals, every decision you took that this brief did not settle, "Left in, probably unused", and **"Not verified"**. Do not copy Fretwise's history into it.
- **`rythmic/IDEAS.md`**: created with one pointer to the root entry; Rythmic's ideas go here from now on.
- **Fretwise, exactly three changes**: (1) the `pages.yml` step of section 2; (2) one link "Rythmic" in the hall's top bar of `src/fretwise.html`, opening `rythmic/`; (3) in the root `CLAUDE.md`, one short section at the top of the build sections: Rythmic exists, lives under `rythmic/`, has its own instructions file, and Fretwise's rules about data apply to it under its own names; and in the root `IDEAS.md`, the pads entry's "Built since" line.

## 9. Not in this build (do not start any of it)

The analyser of the user's song files and Song Studies · Grooves beyond level 5, Hands beyond 3, Beat Lab beyond 3 · Keys and Bass, the Sampler, Perform · the other groove families (swing and shuffle, clave, Brazil) · a drum staff · a second kit or any sample files · pad lights inside games · routing through the Maschine software · anything with the microphone · Bongi's second sprite · importing the user's Fretwise progress into Rythmic · pads as an input inside Fretwise itself · a repository of its own.

## 10. Checks before every commit, and the report

```
node rythmic/tests/extract.js && node --check rythmic/tests/rw.js && node rythmic/tests/sweep.js      # bad 0, twice
.venv/bin/python rythmic/tests/pages_check.py                                                        # all ok
.venv/bin/python rythmic/tests/start.py <the levels the phase touched>
node tests/extract.js && node tests/sweep.js && .venv/bin/python tests/pages_check.py                # Fretwise untouched: bad 0, all ok
python3 rythmic/build.py
git commit … && git push
curl -s https://ealkan23.github.io/fretwise/rythmic/ | grep -o "const BUILD='[^']*'"                # the live build id
grep -c fretwise rythmic/index.html                                                                  # 0
```

Final report to the user, in plain words, lead with what he can do tomorrow: the URL; the first five minutes with the device (open Pads, MIDI mode, Learn the pads, the delay table, which setting to pick, the lights test and what to tell you); what exists (games, levels); the decisions you took; what was left in; and what is **not verified** (all sound, all real pad input, the velocity thresholds, the layout, the delay).
