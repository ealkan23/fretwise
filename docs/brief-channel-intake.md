# Brief: take in a YouTube channel (list, transcripts, every video sorted and summarised)

Reusable. Fill in the settings and give this whole file to a session. It produces for one channel what exists for Jens Larsen (`videos/jenslarsen/`) and Marbin (`videos/marbin/`): the full video list, an English transcript of every lesson, and `_categories.json` + `_categories.md`, where every video has a category, a one-line summary from its title and first minute, the Fretwise game it belongs to and a level. That file is what the "YouTube Notes for one game" briefs filter on (`"game" == GAME_ID`, no `"skip"`).

## SETTINGS (the only part that changes)
```
CHANNEL_URL   = https://www.youtube.com/@<handle>          (the channel's main page, no tab)
FOLDER        = videos/<short name, lower case, no spaces>  (e.g. videos/musicalu)
CHANNEL_NAME  = <the name shown in texts, e.g. Musical U>
APP           = fretwise    (or rythmic: which app's game list the videos are sorted into)
STREAMS       = no          (yes = also take past livestreams from the /streams tab)
```

## Rules
1. **Nothing from this work goes into the app.** The transcripts are the creator's words: they stay in `videos/`, which is git-ignored. Do not commit anything under `videos/`. Planning use only (memory note "YouTube is planning material"); a game gets video material only when the user asks with its own brief.
2. **Be gentle with YouTube.** One caption request at a time, a wait of 8 to 25 seconds between videos (the script does it), never several pulls in parallel, never a video or audio download. On "429 Too Many Requests" the script waits 10, 30, then 60 minutes by itself. Do not lower the waits to save time: a block costs hours.
3. **Resumable, never redone.** Every step skips what is already on disk. If the session stops, the next one starts the same command again.
4. **Nothing guessed silently.** A summary written from the title alone says so ("Probably: …"). A video without English captions keeps its title and is counted in the report.
5. **Talk videos are marked, not dropped**: Q&A, mindset and motivation, general learning-path and beginner advice, general practice talk, interviews get a `skip` field (memory note "skip-talk-videos").
6. House style for every written line: plain English, no em dashes, scale degrees as numbers, Roman numerals only in Berklee form (IIm7, V7, IMaj7), Maj7 not maj7.
7. All tools run from the repo root with the repo's `.venv` (`.venv/bin/yt-dlp`, `.venv/bin/python`). Write any helper script to `/tmp`, not into the repo, unless the user asks.

## Phase 0: prepare
1. Update the downloader first (YouTube changes break old versions): `.venv/bin/pip install -U yt-dlp` and print `.venv/bin/yt-dlp --version`.
2. `mkdir -p FOLDER`. If FOLDER already has files, this is a resumed run: list what exists and continue from the first missing step.
3. Read the game list of APP: the `GAMES` entries (`{id:'…',cat:'…',…,name:'…',area:'…',desc:'…'}`) in `src/fretwise.html` (or `rythmic/index.html`), with grep, never the whole file. Keep `id`, `name`, `area` and the first sentence of `desc` for every game, and leave out entries with `retired:true`. This list is what `game` may be.

## Phase 1: the list of videos
1. List the Videos tab (Shorts are a tab of their own and are left out on purpose). The tab character must be a real tab: use `$'…'`, not `"…\t…"` (an earlier run wrote a literal backslash-t into the file):
   ```
   .venv/bin/yt-dlp --flat-playlist --print $'%(id)s\t%(duration)s\t%(title)s' "CHANNEL_URL/videos" > FOLDER/_list.tsv 2> FOLDER/_list.err
   ```
   With STREAMS = yes, run the same for `CHANNEL_URL/streams` into `FOLDER/_streams.tsv` and append its rows to `_list.tsv` (no duplicate ids).
2. **Check the list.** Every line has exactly three fields split by a real tab; ids are 11 characters; no id twice. Run the listing a second time into `/tmp` and compare the ids: they must be the same set (a short list means a cut-off page; list again). Read `_list.err`: report anything in it.
3. A duration of `NA` is an upcoming premiere or a stream not yet processed: drop that row from `_list.tsv` and name it in the report.
4. Report: the number of videos and their total length.

## Phase 2: which videos are lessons
1. Read all the titles. Choose the categories this channel needs, as was done for each existing channel (Jens Larsen: 18, Marbin: 25; look at their `_categories.md` headings for the kind of split). Two kinds:
   - **lesson categories** (anything that teaches: chords, scales, lines, harmony, rhythm, ear training, solfège, practice method, Q&A…), and
   - **not-summarised categories**: performances, backing tracks, gear and tone, store previews and promos, podcasts, announcements. Their videos get no transcript and no summary.
   Give each category a short upper-case code (`HARM`, `EAR`, `PERF`…) and a heading for the Markdown file.
2. Write `FOLDER/_lesson_ids.txt`: one id per line, every video in a lesson category. When a title does not say what a video is, count it as a lesson (its first minute will decide).
3. Show the user the category list with counts, and go on (no need to wait for an answer unless a category is unclear).

## Phase 3: the transcripts (the slow step)
1. Start the pull in the background and leave it running (it may take hours: about 25 seconds a video):
   ```
   nohup tools/pull_captions.sh FOLDER/_lesson_ids.txt FOLDER > /dev/null 2>&1 &
   ```
   The script asks for the original English auto-captions (`en-orig`), keeps one track per video as `<id>.en-orig.json3`, writes one line per id to `FOLDER/_pull.log` (`ok`, `nosubs`, `error`, `429 … waiting`) and a `DONE` line with counts. Watch it with a check that ends when `DONE` appears, not by polling every few seconds; meanwhile Phase 5 can begin on the videos already pulled.
2. **Second pass for the rest**, once `DONE` is there: the ids marked `nosubs` and `error` go into `/tmp/rest.txt` (`grep -E '^[0-9:]+ (nosubs|error) ' FOLDER/_pull.log | awk '{print $4}' | sed 's/:$//' > /tmp/rest.txt`: the pattern must not match the START and DONE lines); run `LANGS=en tools/pull_captions.sh /tmp/rest.txt FOLDER` (manual English subtitles or other English auto-captions). Ids that fail again: try once more after an hour if the error was not "no subtitles".
3. **Coverage check**: every id of `_lesson_ids.txt` now has a `.json3`, or its last log line is `nosubs` (no English captions) or `error` (private, members only, removed). Report the three numbers. No id may be in none of them.
4. Turn the captions into text with a time stamp every 30 seconds: `.venv/bin/python tools/captions.py FOLDER` (writes `<id>.txt`; skips files already written). Check that every `.json3` has a `.txt` of more than 200 characters; a shorter one is an empty track: count it with the videos without captions.

## Phase 4: sort and summarise every video
Split the video list into groups of about 50 and give each group to an agent (several agents may run at once: this step reads local files only). Each agent gets this section, the game list of Phase 0 and the category list of Phase 2, and returns its entries as JSON. For each video it reads the **title, the length, and the first minute of the transcript** (the lines `[0:00]` and `[0:30]` of `<id>.txt`; read on to `[1:30]` only if the topic is still unclear). Not the whole transcript.

Every video of `_list.tsv` gets one entry, with **all five fields always present** (the Jens Larsen form):
```
"<id>": {"cat": "<code>", "sum": "<one line>", "game": "<game id | none | ''>", "level": "<beginner | intermediate | advanced | ''>", "nogame": "<reason | ''>", "skip": "<kind>"}
```
- `cat`: one code of the category list.
- `sum`: one sentence, at most about 25 words, in your own words: what the lesson teaches and how (an exercise, a tune, a concept), with the names of the chords, scales, tunes or players it uses. Not the clickbait of the title, not "In this video…". From the title alone (no captions, or the first minute is only chat or music): start with "Probably:".
- `game`: the id of the one game whose levels this lesson trains most directly, judged from what it teaches, not from its title's words. `none` when no game fits (then `nogame` says why). For a not-summarised video: `cat` set, `sum`, `game`, `level` and `nogame` all `''`.
- `level`: `beginner` (assumes no more than open chords and the major scale), `intermediate` (assumes seventh chords, II–V–I, positions), `advanced` (assumes the language: altered sounds, reharmonisation, fast lines, outside playing). `''` only for not-summarised videos.
- `nogame`: when `game` is `none`, the topic it would need, as a short reusable phrase (reuse the same phrase for the same topic across the channel, so the counts mean something), e.g. "Practice method, routines and exercises in general".
- `skip`: only for talk videos, one of `Q&A`, `mindset`, `advice`, `practice talk`, `interview`. Leave the field out otherwise. A video that teaches a concrete skill is never skipped, whatever its title.

## Phase 5: merge and check
1. Merge the groups into `FOLDER/_categories.json`: one object keyed by video id, in the order of `_list.tsv`, 2-space indent, UTF-8 (`ensure_ascii=False`).
2. **Check it with a script** (all must hold; fix and check again):
   - the keys are exactly the ids of `_list.tsv`; every entry has the five fields; `skip` only with one of the five values;
   - `cat` is a known code; `game` is an id of the game list, `none` or `''`; `level` one of the four values;
   - lessons: `sum` not empty, `level` not empty, `game` not `''`; `game` = `none` ⇔ `nogame` not empty;
   - not-summarised videos: `sum`, `game`, `level`, `nogame` all `''`;
   - every video without English captions has a summary starting "Probably:";
   - no summary contains an em dash or "In this video".
3. **Read twenty entries yourself** against their first minute (chosen at random, at least five with a game, five with `none`, three skipped): the summary is true, the game is the best fit. If more than two are wrong, re-sort that agent's group.

## Phase 6: the readable file
Write `FOLDER/_categories.md` in exactly this form (it is the Jens Larsen file's form):
```
# @<handle>: every video by category, with a one-line summary

<N> videos (Shorts excluded). <L> lessons summarised from the title and first minute of the transcript, with the Fretwise game and a level; <K> lessons have no English captions. Made <date>.

## <category heading> (<n> videos, <h> h <m> min)
- **[<title>](https://www.youtube.com/watch?v=<id>)** · <m:ss>  
  <summary> *(game: <game id>; <level>)*
```
- A lesson without a game: `*(game: none / <nogame>; <level>)*`. A not-summarised category's heading ends in "(not summarised)" and its entries are the title line only, without the two trailing spaces.
- Length as minutes:seconds, also over an hour (`66:26`). Section lengths as `<h> h <m> min`. Lesson categories first, in the order of the curriculum (the basics before the advanced), then the not-summarised ones. Inside a section, the order of `_list.tsv` (newest first).
- Check: every id of `_list.tsv` appears exactly once in the file.

## Phase 7: report, and keep the record
1. Report to the user in plain words: the number of videos and lessons, the categories with counts and hours, how many have no English captions and which errors remained, how many were marked `skip` and of which kinds, and **the count of lessons per game** (and the `none` topics that come up most: they are what no game teaches). Name what you could not do.
2. Update the memory note "skip-talk-videos" with this channel's skip counts, and the memory note "YouTube is planning material" with one line saying the channel was taken in (date, FOLDER, counts).
3. Nothing to commit: everything is in the git-ignored `videos/`.

## Notes from the earlier runs
- Jens Larsen, 27 Nov 2026: 1,164 videos, 967 lessons pulled, 907 with captions, one 429 in the whole run; 128 skipped. Marbin: 879 videos, 570 lessons pulled, 559 summarised, 11 without captions; 40 skipped.
- Auto-captions mangle music words ("dionic" for diatonic, "melidian" for Lydian, "trone" for tritone, "a void note" for avoid note): read by context.
- The `_list.tsv` files of Jens Larsen and Marbin contain a literal backslash-t between fields (the old listing command). Read those two with `split('\\t')`; files made with this brief use a real tab.
- Marbin's `_categories.json` predates the five-field form (some entries lack `level` or `nogame`, a few have `why`); leave it as it is unless the user asks.
