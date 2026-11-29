# Fretwise: ideas talked about and not built

Features and changes that came up in conversation and were **not** added to the app. Kept so nothing is lost between sessions.

**For any session working in this repo:** whenever a feature or change is discussed and not built (offered and declined, postponed, "not now", left open by a question), add it here in the same turn: the date, what it is, why it was not built, and what it would take. When an item is built, move it to "Built since" at the bottom with the date and commit. Do not delete items.

CLAUDE.md also holds older "not built" notes inside its build sections (search it for "Not built", "Not done", "Still missing"). This file is the one list from 26 Nov 2026 on.

## Open

### Reading goal (goal R, "Read at sight"): from the outside review of 26 Nov 2026
The full description the review was made from: `docs/goal-R-read-at-sight.md`. The user asked for commentary only; nothing here is decided.

**Briefed on 26 Nov 2026, built the same day:** items 1, 2, 4, 5 and 6 were written up for a building session in `.claude/reading-brief.md` (phases A to D; five proposed choices to confirm with the user first). Items 3, 7 and 8 and the smaller points are not in that brief.

1. **Fairer grading of long takes.** Today any wrong note fails a whole take (long pages forgive one unheard note in sixteen and a few late ones). Idea: grade pages of four bars and more by the share of notes right and in time, with no stop, e.g. 90 to 95 %. Small. Should come before anything that makes the lines harder. **Built 26 Nov 2026 (reading build, phase A): see Built since.**
2. **Scan time that grows with the page.** With "Listen as soon as the question appears" on, the count-in starts at once: about four seconds to look, the same for a 5-note line and a 32-bar page. Idea: a look time set by the length of the page (a few seconds for a line, up to about 30 for a page), then an automatic count-in. Small. **Built 26 Nov 2026 (reading build, phase A): see Built since.**
3. **A target tempo for the master standard.** Passing never depends on tempo; every level can be passed at its slowest. Idea: each level's green standard is measured at a stated tempo. Limit: above about 120 the microphone stops separating swung eighths. Small.
4. **Goal changes.** Move to "also helps": Reading Rhythm 18 (12/8), 22 (sixteenth-note triplets), 23 (5/4 and 3/8), 24 (changing meters), and Rhythm Dictation 1–4. Keep Reading Rhythm 21 (broken triplets) required. Possibly require Sing the Page 1–6 (held back: that game has never been tried with a real voice). Small. **Built 26 Nov 2026 (reading build, phase B), with Reading Rhythm reordered: those four levels are now 23–26 (12/8, sixteenth-note triplets, 5/4 and 3/8, changing meters). Sing the Page stays in the appendix.**
5. **Longer lines early.** Sight Reading 1–23 ask 4 to 17 notes; four bars appear only sometimes (levels 7, 13, 16, 20) and real length starts at level 24. Idea: four bars from about level 3, eight by the middle of the ladder, kept easy and slow. Medium. **Built 26 Nov 2026 (reading build, phase C).**
6. **A chord-chart strand.** Levels that show chord symbols over bars with slashes or written rhythms (hits, pushes) and listen to the strummed chords in time: one chord a bar, then written rhythms, two chords a bar, a 12- or 16-bar chart. Reuses the chord-and-beat grading of Comping and Repertoire 9. Limits: notes under C3 are not checked, a voicing cannot always be told from another of the same chord, timed strums are untested on a real guitar. A real build. **Built 26 Nov 2026 (reading build, phase D) as the game Chart Reading.**
7. **Melodies that read like jazz heads.** (Excluded for now by the user, 26 Nov 2026.) The reading lines move by step and third inside the key. Idea: arpeggios, leaps of a 6th or 7th, chromatic approach notes, enclosures, more accidentals, written by rule over the stored changes. Correctness can be proved by test; whether they feel like real heads needs the user's and the teacher's eyes. Do after items 1 and 5. A real build.
8. **The band under the long pages.** Piano, bass and hi-hat playing the changes under the 16- and 32-bar pages. Needs headphones (the microphone hears speakers). Medium.

Smaller points of the same review, not built:
- Sight Reading 7 still draws position II or IV from question to question; Reading was split into one position a level, Sight Reading was not.
- The rhythm of repeated notes is not checked (equal pitches in a row count as one note: a limit of the note detector). Needs re-attack detection and testing on the real guitar.
- ~~Sight Reading 29's tempo text says the eighths stop swinging under 80~~: corrected in phase C of the reading build (26 Nov 2026).
- Written chords of three and four notes on the staff (Reading 13 has two notes only).
- Multi-bar rests to count; coming in after bars of silence.
- Choosing the position yourself (every level names it).
- Positions X to XII, ledger lines above the 12th fret, 8va.
- Keys beyond four sharps or flats (D♭, G♭).
- Minor-key lines with the raised 6th and 7th outside the tune pages.
- Other chart markings read and played: tempo and style words, articulations, a key or meter change inside a chart, "last time only", fermatas.
- A last "for life" stage: 15 minutes of new pages a day at a rising tempo (the lines are already new every time, and Endless exists).

### The user's own tunes in Sight Reading (26 Nov 2026)
An entry tool: type a melody in with the rhythm writer (a value, then a pitch) and its chords; it is saved on the user's machine only (never in the repo or on the public site) and Sight Reading shows it as a page in any key and position. `srTunePage` already takes a tune in the app's tune format. Came up when the user asked about pages from a fake book: those melodies are copyrighted, so they are not put into the app or the repo; pages may be shown as study material for how heads are built. Not built; the user was asked whether to add it and has not answered.

### "Everything" levels in two difficulties, Medium and Hard (26 Nov 2026)
The user finds Reading Rhythm 16 "Everything so far, in 4/4" far too hard: the counting grid changes from beat to beat (triplets, then sixteenths, then eighths) with rests and dots on top. Plan put to him:
- **Medium**: one grid a bar (an eighth bar, a sixteenth bar or a triplet bar; the grid changes only at a bar line, held for two bars = one line of the page), at most one rest, dot or tie inside a bar, a slower start tempo.
- **Hard**: the level as it is.
- Recommended form: Medium inserted before each "everything" level (today Reading Rhythm 18, 21, 23; they were 16, 20, 25 before the two reorders of 26 Nov 2026), a renumbering migration, his answers staying with Hard; Hard in "also helps". Alternative: a Medium/Hard switch on the level page (no migration; a pass on Medium would count as a pass on Hard).
- Open questions he has not answered: only Reading Rhythm, or also Jazz Rhythm 10 and Rhythm Dictation 15–16; is Hard required to move on.
- **26 Nov 2026, later (user, after 79 blocks at 65 % and ±55 ms on screen: “very packed… different grids, sixteenth rests, triplet rests… how should we approach this”).** Proposed instead of a single Medium level: a short ladder that teaches the *switch* of grid by itself before the rests come back. Each figure was already passed alone (levels 1–15); what the level adds is a new counting grid on every beat. Steps:
  1. **The grid changes by the bar**: eighths, triplets and sixteenths, one grid a bar, only the full figures (no rests, ties or dots).
  2. **The grid changes on beat 3**: the same, two grids a bar.
  3. **The grid changes on any beat**, still without rests.
  4. **Rests and dots inside the grids** (sixteenth rests, broken triplets, dotted figures), grid by the bar again.
  5. The level as it is (today's 16).
  Pulse & Feel 5 “Switching subdivisions” already trains the switch on the click without reading (two bars of each); step 1 is its reading counterpart. Would be inserted before Reading Rhythm 16 (a renumbering migration, his answers staying on today's level); whether the same ladder goes before 19 and 21 is open. **Built 26 Nov 2026 (late) as four levels, then made two on 27 Nov 2026 at the user's word: 16 Switching grids, 17 Rests and dots inside the grids, before 18 “Everything so far, in 4/4”.** Still open: the same before 21 “Everything so far” and 23 “Everything” (asked, not answered).

### Goal D and the dictation levels (25 Nov 2026)
Since Rhythm Dictation became its own game, goal D (comping) requires Rhythm Dictation 5–14 in stage 3 (it required three dictation levels before): old Swing dictation is new level 14 and a goal's levels run from 1 without a gap. Offered and not answered: move the swing-dictation requirement to "also helps", so that D requires Rhythm Dictation 1–8 only.

### Chart Reading: what the measurements left open (26 Nov 2026)
- A slow roll across the strings (about 100 ms between strings) is not heard as a strum at any spacing (synthetic test). The game says “strum, do not roll”; if real playing needs rolls, the strum detector's jump test would need retuning on real takes.
- The headless test pipe sometimes produces faint extra strums mid-ring that count against a chart; not filtered. Worth checking on real takes whether a quiet extra strum should be ignored.
- Strums closer than one beat (eighth-note comping figures) are not written; the measured limit is about 0.4 s with a quick strum.

### The 16-note threshold of the fairer grading (27 Nov 2026, from the review of the reading build)
The share rule (90 % of the notes, no stop) starts at 16 notes, as briefed. Measured over 300 draws a level: in Sight Reading 3 to 5 and 11 most four-bar lines have fewer than 16 notes (long notes and rests), so they are still graded strictly: one wrong note fails four bars (level 4: 200 of 204 four-bar lines; level 3 and 5: about half). The early levels, where the longer lines were introduced, therefore get the least of the fairer grading. Idea: start the share rule at 10 notes (at 90 % a line of 10 to 19 notes then forgives one note) or grade every four-bar line by it. Not built: the user confirmed 16 before the build; put to him as a question.

### A soloing course's contents checked against Fretwise (27 Nov 2026)
The user sent the contents of a ten-chapter course on soloing over changes (foundation, two notes through the form, arpeggios, the Barry Harris scale exercise, chromaticism, arpeggios from the 3rd, triplet arpeggios, bebop phrases, melodic minor, phrasing and dynamics) and asked what Fretwise does not cover. Not covered, or only in part (nothing decided, nothing built):
- **Melodic minor as chords**: its diatonic triads and seventh-chord arpeggios played in position (Scale Runner has the scale only; Drop-2 21 has the grips, not the arpeggios).
- **Triplet arpeggios through changes**: a four-note arpeggio in eighth-note triplets crossing the beat, through the scale and through a progression (Scale Runner 4 has scale triplets only).
- **The Barry Harris scale exercise over a progression**: scale lines descending from a chord tone with a chromatic passing note added so that chord tones fall on the beats, through the changes (Scale Runner 7 has the 1-to-7 run in one key; Improvise grades lines by rule, not this exercise).
- **Bebop scales with the added passing note in time**: the major bebop scale (♯5 / ♭6 added) and the dominant one run so chord tones land on beats, over chords (Arpeggio Runner 12 has the dominant run; Chord–Scale 6 is on paper).
- **Arpeggios from the 3rd (3–5–7–9) through a whole progression** (Arpeggio Runner 18 has them over one chord; 19 has ninth arpeggios).
- **One phrase taken through every chord of a tune** (a lick moved to fit each change), and **composing / writing your own lines** (no entry tool).
- **Phrasing and dynamics in a solo**: accents on off-beats, ghost notes, slurs, loud and soft inside a line, graded on a played line (accents exist only for tapped or strummed rhythm in Reading Rhythm 29–31 and Pulse & Feel).
- **Playing the melody of the tune the course uses**: not possible as written (copyrighted melodies stay out of the app); the user's own tunes entry tool is the related open idea above.

### Major pentatonic (27 Nov 2026, asked: “is there major pentatonic on our games”)
It is in Scale Runner 18 (inside the major fingerings), Blues Boxes 7 and 9, and on paper in Chord–Scale 9. Offered, not answered: the five major-pentatonic shapes over the neck as Blues Boxes 1–4 do for minor (the same five shapes from another note); your own line on it over a major or dominant chord, graded by rule.

### Diatonic seventh chords up the key: what is missing (27 Nov 2026, user: “does our games ever ask me to run diatonic 7th chords within a scale, drop-3s, drop-2s?”)
What exists: Scale Runner 14 (single-note seventh arpeggios from every degree, C major only); Shells 6 (shells up the key, roots on 6 and on 5, untimed); Drop-2 11 (drop-2 up the key on strings 5–2 only, root in the bass or 7th in the bass, major, four keys each, untimed); Drop-2 21 (harmonic and melodic minor up one set, every voice a scale step, in time); Triad Shapes 15 (triads of a key up one set, in time). Not built:
- **Drop-3 up the key** (strings 6-4-3-2 and 5-3-2-1): no drop-3 level is played at all, only named and marked (Shells 9–11).
- **Drop-2 up the key in major as Drop-2 21 does minor**: every voice one scale step, on each string set (Drop-2 11 is one inversion on one set, untimed).
- **Drop-2 up the key with the 3rd or the 5th in the bass**, on the top and low sets, and in time with the click.
- **Seventh arpeggios up the key in other keys than C** (Scale Runner 14), and in melodic minor (see the soloing-course list above).

### Scale Runner: positions where the tonic falls under the 3rd finger (27 Nov 2026, user: “start with finger 3 shapes are bullshit, are you sure these are in Leavitt's method?”)
D major in position III came up in Scale Runner 7 as type 4D (the tonic under finger 3, fourth-finger stretches on five strings). In a system that puts all twelve keys in one position (Leavitt's twelve fingering types), two keys always land with the tonic under the 3rd finger: types 1D and 4D (A♭ and D♭ in position II; D in III is the same type moved up). So the shapes belong to that system by arithmetic, but **the note-by-note fingering of each stretch type in the app was reconstructed by rule, not copied from the book** (see the Scale Runner section of CLAUDE.md), so its stretches may not be Leavitt's. Offered, not decided: keep types 1D and 4D out of every level but “Twelve keys in one position” (where covering all twelve is the point), or check them against a photo of the book's page. Waiting for the user. Later the same day he sent the seven-shape sheet (the one set aside on 12 Nov 2026 as having wrong notes): root on string 6 under fingers 1 (first-finger stretch), 2 and 4; on string 5 under 1, 2 and 4; on string 4 under 1 (first-finger stretch). Read note by note in C, three of its shapes (type 1 in position II, type 1a in II with F, type 4 from string 5 in III) are right and equal the app's fingerings; none puts the tonic under finger 3. **Built 27 Nov 2026**: Scale Runner's positions per key are these seven (in C: II, III, V, VII, IX, XI, XII), finger-3 types only in “Twelve keys in one position”; VIII is no longer asked (not kept when asked).

### YouTube Notes for other games (27 Nov 2026)
**28 Nov 2026: built for Arpeggio Runner as well (the user's standard brief); other games still open.**
Scale Runner got “YouTube Notes”: one textbook entry for each tagged video lesson (Jens Larsen, Marbin), from its lesson card. The code is generic (`YT_GAME[gameId]`), and `videos/<channel>/_categories.json` already tags other videos by game (e.g. `voicelead`, `repertoire`). Not built for any other game: the user asked for Scale Runner only. What it would take: the same four phases (digests, verification, writing, proof-read) for that game's tagged videos, a new `YT_GAME[gid]` in the YTG block.

### The 37 scale lessons checked against Scale Runner and Along the Neck (28 Nov 2026, user: “is our scale games missing any major stuff from this… what can be added, changed, tweaked”)
All 37 entries of “Scales from the video lessons” read against the level lists of Scale Runner, Along the Neck, Modes, Blues Boxes and Arpeggio Runner. A rundown was given; nothing built, nothing decided. **Built on 28 Nov 2026 by the brief `.claude/scale-lessons-brief.md` in four phases (see “Built since”). Still open from this entry, not built: one phrase in every position of a key or in twelve keys in one area (it needs a way to store a lick); side-stepping pentatonics, whole tone from the 5th of a minor chord, the whole-tone string-skip shapes, groups of six, the three “uncommon” pentatonics, harmonic major, the augmented scale; CAGED; four notes per string as a fingering.** Built in phase A: major gap 1, the smaller gaps “diatonic sixths” (in position), “stacks of fourths”, “triad orders as three notes”, “a third apart”, “note names in the position”, and the F and G generators for triads and seventh chords.** Ranked by how often and how strongly the lessons ask for it.

**Major gaps**
1. **Thirds, triads and seventh chords in melodic and harmonic minor** (lessons: “do all three exercises in major, melodic minor and harmonic minor”). Scale Runner 17 runs the two minor scales only as scales. Small: `scQ` patterns are index-based over the position's notes, so `scale:'mm'|'hm'` with `pat` 3 / tri / 7 already works; needs levels, texts, sweep. (Same item as “Melodic minor as chords” in the soloing-course list.)
2. **The bebop arpeggio through the scale**: a half step below the root, then 1 3 5 as an eighth-note triplet, the 7th on the next beat, on every diatonic seventh chord. Taught in about twelve of the 37 lessons; no game asks it (Arpeggio Runner 9–11 enclose the tones of one chord, not the row of the key). Needs a pattern with a mixed rhythm (the grid allows it; `scQ` has one `div` per run) and a chromatic note outside the position's fingering. Medium.
3. **The pivot arpeggio through the scale** (root, then 3 5 7 an octave lower, or the root an octave up, plus the resolving step below the 7th). In no game. Medium (leaves a one-octave span; position fit to prove).
4. **The scale of every chord through a tune** (Barry Harris's opening exercise: one bar = root up to the 7th, two bars = up and back), in one area of the neck. Scale Runner 7 has the run in one key at a time. Material exists (`E8`, `FORMS`, `formQual` scale families). Medium. Sister exercise: **the never-ending line** (unbroken eighths, the scale changes exactly at the chord change, a turnaround with altered dominants), which could be an Improvise spec (scale notes only, by step, no stop).
5. **The arpeggio from the 3rd (and from the 5th) through II–V–I**: FMaj7 / Bm7♭5 / Em7 over Dm7 / G7 / CMaj7. Arpeggio Runner 18 has them over one held chord only (rows exist for the 3rd of Maj7, m7 and 7 and the 5th of 7 and Maj7; **no m7 from the 5th of a m7**, the lessons' Am7 over Dm7). Small to medium.

**Smaller gaps**
- **Diatonic sixths** in position (and as an Along the Neck figure on two strings). Small: a new `SC_ST` kind `[0,5]`.
- **Stacks of fourths** (three notes, quartal arpeggios) through the scale; Scale Runner 12 has two-note fourths only. Small: kind `[0,3,6]`.
- **Triad orders as three notes**: 3 1 5 (named in two lessons), 1 5 3, 5 1 3, 3 5 1 in triplets; Scale Runner 19 has four-note shapes and the inversions. Small.
- **Triads with a leading note** (half step under the root going up, under the 5th coming down) and **triads with an enclosure in front** (scale note above, half step below, then 1 3 5) through the scale; the **Parker enclosure** (3rd above, half step below, scale note above, target) through the scale; **arpeggio with a chromatic tail from 7 to 5**; **two arpeggios chained** (Am7 into FMaj7). Each a pattern with outside notes: same engine work as item 2.
- **Triads and seventh chords of the key a third apart** (Dm F Am C Em G B°) instead of by step. Small: a step option in `scPattern`.
- **The scales of one tune in one position** (a C jazz blues: C, F and A dominant scales, D Dorian, G Mixolydian without moving the hand). Scale Runner 15 has twelve keys in one position but not a tune's own set. Small to medium.
- **One phrase in every position of a key / in twelve keys in one area** (a fixed lick moved). Not built anywhere (see the soloing-course list).
- **Three notes per string** (seven shapes) as a fingering: nowhere. Along the Neck 4 and 6 use three-and-four and four notes a string. For speed and even picking; the microphone cannot check strings. Medium.
- **Along the Neck**: triads of the key up one string set as single notes (cascading; Triad Shapes 15 strums them); harmonic minor along a string and over the whole neck (level 8 has melodic minor only); sixths along two strings.
- **Minor pentatonics on the 2nd, 3rd and 6th of the key played over the chord** (E minor pentatonic over CMaj7): on paper only (Chord–Scale 9). **Side-stepping pentatonics** (out a whole step down, back in), whole tone from the 5th of a minor chord, the whole-tone string-skip shapes, groups of six, the three “uncommon” pentatonics, harmonic major, the augmented scale: fusion or shred material, none in a game; low priority for the stated goals.
- **Note names in the position** (“know the name of every note as you play it”): the diagram shows degrees; a label switch degrees / note names / none would serve it. Small.

**Changes to what exists**
- **Order**: the lessons' ladder is scale → thirds → triads → seventh chords, said in ten lessons. Scale Runner puts Groups of three and four (9) before thirds and Fourths (12) between thirds and triads; one lesson calls the four-note grouping “good for the fingers, not a line”. Proposal: Fourths after Seventh chords, groups of three and four moved behind them or into “also helps” (a renumbering migration; goal A requires scales 9–14).
- **Triads (13) and Seventh chords (14) are in C only**; thirds have a C level and a C, F, G level. Add F and G generators (Twelve keys in one position already runs them round the circle).
- **Seventh chords “from the tonic first”** is the Barry Harris exercise as the lessons give it: keep; say so in the level note.

### One textbook per game: the full notes and the YouTube Notes merged (28 Nov 2026)
The user asked for a brief to merge a game's full notes and its per-video YouTube Notes into one university-level
textbook, organised by subject, consolidated (repeated material taught once), in the most logical progression, with a
clean-up afterwards. Written, not run: `docs/brief-merge-notes.md` (settings for Arpeggio Runner; phases inventory →
consolidation → plan with an outline checkpoint → writing → editing → verification → install and clean-up → publish).
Open choices in its settings: stop at the outline for the user's approval (yes by default); remove the per-video page
after the merge (yes by default). The user's 28 highlights in Arpeggio Runner's notes must be re-anchored (the brief says how).

### A pad controller for Bongi's games; finger drumming (28 Nov 2026, user showed a Native Instruments Maschine MK3 and asked whether Bongi's games could be extended to teach it)
Discussed, not built; the user does not own the device yet.
- **Pads as an input** (Web MIDI in Chrome; works on the live site): a third way to answer beside the keyboard and the microphone in the continuous rhythm games. A pad sends which pad, how hard (velocity) and an exact time, so the accent levels (microphone only today) and Two Hands (keys F and J today) would get a real instrument. Small to medium. Unknown until tried with the device: whether the MK3 sends MIDI to the browser while its own software is open (it has a separate MIDI mode).
- **A finger-drumming game** (Bongi): kick, snare and hi-hat on pads, written on a drum staff: the backbeat, eighth and sixteenth hats, shuffle, the swing ride pattern, bossa, fills, ghost notes and accents by velocity, independence between the hands. Reuses the Two Hands engine (a hit belongs to a hand) with more voices, the percussion staff and the Metronome page's drum sounds. A real build; could be developed and tested with simulated pad events, not verified until played on pads.
- **Not teachable by the app**: the device's own workflow (its software, sampling, patterns, scenes, the browser); a written checklist at most.

### Found while planning Scale Runner's Combined Notes (28 Nov 2026; not built, put to the user)
- **Scale Runner 24 and 25 play the blues VI7 (A7 in C) with different scales:** level 24 (`SL_BL`) Mixolydian ♭9 ♭13 only; level 25 (`CST` row V7/II) Mixolydian ♭13 first. Make them agree, or say in both why.
- **Errors in Scale Runner's current Full Notes** (the Combined Notes will have them right): the movable one-octave figures (`oct()`) no longer match the game's fingering since 27 Nov (finger 1 on strings 6 and 4 is now reached by a first-finger stretch, one position higher; `scOctQ`); the chromatic-tail sentence "a minor 7th lies three above the 5th" is wrong for m7♭5 (also in the level's own explanation `SL_FIG.ct.px`; the code decides by distance and is right); "each group fills one click" is wrong for groups of four (two clicks).
- **An option to stay in one position in Scale Runner 1:** both teachers say learn one position first; level 1 draws all seven shapes of C from the first question.
- **Taught in the Combined Notes, asked by no level** (each chapter's “In the games” line says so; candidates for levels, none built): sixteenths in Scale Runner · thirds turned while going up · which stacked fourths fit a chord · stacked fifths · framing an arpeggio, the added sixth, octave displacement · the bebop arpeggio from the 3rd · the triad enclosure with the target last, and its reverse · the choice between the two enclosure orders · the Parker lick on the 3rds of II–V–I · one phrase's versions placed over II–V–I · trills, chromatic triplets, Barry Harris's passing notes · triads from a half step below · D major over CMaj7 and other triad pairs · the Benson figure · triads a third apart on one string set · one phrase in every position, and twelve keys in one area · the arpeggio from the 3rd through a whole tune · a lick moved through a song · the arpeggios of each scale through a turnaround · harmonic major, and holding the root while the bass changes · the uncommon pentatonics · the augmented scale, whole tone by string groups · going out and back in · CAGED (mention only: the user declined Chord Forms) · four notes a string · the group of six for speed.

## Built since

- **26 Nov 2026, reading build phase A** (Reading goal items 1 and 2): Sight Reading takes of 16 notes and more pass at 90 % of their notes right and in time with no stop of more than four beats; a scan of 2 seconds a written bar (4 to 30) before every count-in, Space to cut it short. Commit: fe8adf4.
- **26 Nov 2026, reading build phase B** (Reading goal item 4): Reading Rhythm reordered (18 Cut time, 19 Everything so far, 20 Broken triplets, 21 Everything, 22 Road map, played, 23 12/8, 24 Sixteenth-note triplets, 25 5/4 and 3/8, 26 Changing meters); goal R requires Reading Rhythm 1–22, no Rhythm Dictation; 101 → 93 required levels. Commit: 74c44df.
- **26 Nov 2026, reading build phase C** (Reading goal item 5): Sight Reading 3–12 ask four bars two times in three, 13–23 eight bars half the time and four a third (the shift lines of 21 too); every existing two-bar generator kept, at a sixth of the draws from level 13; the scan and count-in box fixed at the top. Commit: 0064bf5.
- **26 Nov 2026, reading build phase D** (Reading goal item 6): the game Chart Reading (ten levels, Joe), in goal R (stages 4 and 5) and goal D's appendix; on the way, strummed takes longer than about 20 s no longer lose their last strums, and the one take length in twenty that broke the note detector's shader is analysed again padded. Commit: 16cc108.
- **26 Nov 2026 (late), the grid ladder**: Reading Rhythm 16 Switching grids: by the line · 17 on beat 3 · 18 on any beat · 19 Rests and dots inside the grids, before “Everything so far, in 4/4” (now 20); required by goal R. Commit: 4364b20.
- **27 Nov 2026, the grid levels made one**: Reading Rhythm 16 Switching grids (by the line, on beat 3 or beat by beat, drawn line by line), 17 Rests and dots inside the grids, 18 Everything so far, in 4/4 (31 levels). Commit: 7dd7e90.
- **27 Nov 2026, Scale Runner on the seven-shape sheet**: every key's positions are the sheet's seven (no tonic under finger 3) except in “Twelve keys in one position”. Commit: de6eeb0.
- **28 Nov 2026, the scale lessons build, phase A**: Scale Runner asks sixths, stacked fourths and the triad as 3 1 5, 1 5 3, 5 1 3, 3 5 1; triads and seventh chords in C, F and G and a third apart; a new level 20 with thirds, triads and seventh chords in melodic and harmonic minor; the diagram's dots can show note names or nothing. Commit: a92d299.
- **28 Nov 2026, the scale lessons build, phase B**: Scale Runner in the lessons' order (scale, thirds, triads, seventh chords, then the vocabulary, then fourths and groups; 23 levels) with three new levels: 13 The bebop arpeggio, 14 Pivot arpeggios (with two arpeggios chained), 15 Triads with leading notes and enclosures (also the four-note enclosure and the arpeggio with a chromatic tail); the line on a staff beside the diagram. Covers major gaps 2 and 3, the “order” change and the leading-note and enclosure items of the 37-lessons entry. Commit: 013b9fa.
- **28 Nov 2026, the scale lessons build, phase C**: Scale Runner 24 The scales of a blues in one position, 25 The scale of every chord, through eight bars; Arpeggio Runner 20 From the root, then from the 3rd, through II–V–I (and Am7 over Dm7 in level 18); Improvise 16 The line that never stops. Covers major gaps 4 and 5 and “the scales of one tune in one position”. Commit: f6d964c.
- **28 Nov 2026, the scale lessons build, phase D**: Along the Neck 8 with harmonic minor, 10 Triads of the key up one string set (single notes), 11 Sixths on two strings, 12 Three notes per string; Modes 14 Pentatonics inside the scale (and Chord–Scale Reflex 9 no longer answers a pentatonic that holds the 4th of a dominant). Covers the Along the Neck items, three notes per string and “minor pentatonics over the chord” of the 37-lessons entry. Commit: 297f8d0.
