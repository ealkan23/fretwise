#!/bin/bash
# Slowly pull YouTube captions (json3, one English track) for a list of video ids. No video is downloaded.
# Usage: tools/pull_captions.sh <idlist> <outdir>          (one id per line; run from anywhere)
# Env:   LANGS      caption track(s) asked for, default en-orig (the original auto-captions); the second pass uses LANGS=en
#        WAIT_S     the shortest wait between two videos, in SECONDS, default 8
#        WAIT_SPAN  added at random, in seconds, default 18   (so 8 to 25 s between videos; yt-dlp adds its own 3 s)
# Safe to stop and start again: an id that already has a .json3 is skipped (and costs no wait). On 429 (Too Many Requests)
# it backs off 10, then 30, then 60 minutes and tries the same id again (four tries). Every id gets one log line in <outdir>/_pull.log:
#   ok      a track was saved          nosubs   the video has no track in LANGS          error   anything else (private, members only, removed…)
# The last line is DONE with the counts of this run.
YT="$(cd "$(dirname "$0")/.." && pwd)/.venv/bin/yt-dlp"
LIST="$1"; OUT="$2"; LOG="$OUT/_pull.log"
[ -f "$LIST" ] && [ -d "$OUT" ] || { echo "usage: $0 <idlist> <outdir>"; exit 1; }
WAIT_S=${WAIT_S:-8}; WAIT_SPAN=${WAIT_SPAN:-18}; LANGS=${LANGS:-en-orig}
total=$(grep -c . "$LIST"); n=0; back=0; ok=0; nos=0; err=0; had=0
echo "$(date '+%F %T') START $total ids, langs $LANGS, wait ${WAIT_S}+0..$((WAIT_SPAN-1)) s" >> "$LOG"
while read -r id; do
  id="${id%%[[:space:]]*}"; [ -z "$id" ] && continue
  n=$((n+1))
  if ls "$OUT/$id".*.json3 >/dev/null 2>&1; then had=$((had+1)); continue; fi
  res=""
  for try in 1 2 3 4; do
    msg=$("$YT" --skip-download --write-auto-subs --write-subs --sub-langs "$LANGS" --sub-format json3 \
          --sleep-subtitles 3 -P "$OUT" -o "%(id)s" -- "https://www.youtube.com/watch?v=$id" 2>&1)
    if ls "$OUT/$id".*.json3 >/dev/null 2>&1; then
      [ -f "$OUT/$id.en-orig.json3" ] && rm -f "$OUT/$id.en.json3"     # keep one track only
      echo "$(date +%T) ok $n/$total $id" >> "$LOG"; ok=$((ok+1)); back=0; res=1; break
    elif echo "$msg" | grep -q "429\|Too Many"; then
      back=$((back+1)); w=$((back==1?600:back==2?1800:3600))
      echo "$(date +%T) 429 on $id, waiting $((w/60)) min" >> "$LOG"; sleep $w
    elif echo "$msg" | grep -qi "no subtitles\|There are no"; then
      echo "$(date +%T) nosubs $n/$total $id" >> "$LOG"; nos=$((nos+1)); res=1; break
    else
      echo "$(date +%T) error $n/$total $id: $(echo "$msg" | grep -i 'error' | head -1)" >> "$LOG"; err=$((err+1)); res=1; break
    fi
  done
  [ -z "$res" ] && { echo "$(date +%T) error $n/$total $id: still 429 after four tries" >> "$LOG"; err=$((err+1)); }
  sleep $((WAIT_S + RANDOM % WAIT_SPAN))
done < "$LIST"
echo "$(date '+%F %T') DONE ok $ok, nosubs $nos, error $err, already there $had, of $total" >> "$LOG"
