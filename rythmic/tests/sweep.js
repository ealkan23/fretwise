// Rythmic sweep: every game, every level, every generator. A pruned copy of Fretwise's tests/sweep.js (the checks of the kept games), then Rythmic's own blocks.
// Checks choices contain the answer, multi/fret/tap/mic questions pass their own grader with a perfect answer,
// Run: node rythmic/tests/extract.js && node rythmic/tests/sweep.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'rw.js'),'utf8').split('/* ============ VIEWS ============ */')[0];
global.localStorage={getItem:()=>null,setItem(){}};global.window={};global.document={getElementById:()=>null,addEventListener(){}};global.navigator={};global.performance={now:()=>0};global.location={protocol:'file:'};global.requestAnimationFrame=()=>0;global.cancelAnimationFrame=()=>{};
const played=[];
/* The checks are plain code inside BODY (never called): its text is evaluated after the app script, in the same scope. */
function BODY(){
S={gid:'pulse',used:new Set()};let bad=0,cnt=0;

/* one input per game: every level must exist in at least one mode; the sweep runs each level in a mode that has it */
const setMode=(id,gm)=>{const gg=G(id);gg.mode=gm?'play':'mark';gg.opts=gg.opts||{};gg.opts.tapMic=gm;};
for(const g of GAMES){S.gid=g.id;g.levels.forEach((lv,li)=>{setMode(g.id,false);if(!levelAvail(g.id,li+1)){setMode(g.id,true);if(!levelAvail(g.id,li+1)){bad++;console.log('NO MODE',g.id,li+1);}}});setMode(g.id,false);
 g.levels.forEach((lv,li)=>{for(const gm of [false,true]){setMode(g.id,gm);if(!levelAvail(g.id,li+1))continue;
  for(let i=0;i<150;i++){const q=pickQ(g.id,li+1);if(isGuitarQ(q,g.id)!==guitarMode(g.id)){bad++;console.log('MIXED INPUT',g.id,li+1,q.ui,guitarMode(g.id));break;}}}});setMode(g.id,false);}

for(const g of GAMES){S.gid=g.id;g.levels.forEach((lv,li)=>lv.g.forEach(gen=>{{const gg=G(g.id);gg.mode='mark';gg.opts=gg.opts||{};gg.opts.tapMic=false;if(!levelAvail(g.id,li+1)){gg.mode='play';gg.opts.tapMic=true;}}for(let i=0;i<120;i++){let q;try{q=pickQ(g.id,li+1);}catch(e){bad++;if(bad<8)console.log('THROW',g.id,li+1,e.message,e.stack.split('\n')[1]);break;}cnt++;
 try{
 if(q.ui==='choices'){if(!q.choices||!q.choices.includes(q.answer)||new Set(q.choices).size!==q.choices.length||q.choices.length<2)throw new Error('choices '+JSON.stringify(q.choices)+' ans='+q.answer);}
 if(q.ui==='multi'){if(!q.answer||!q.answer.length)throw new Error('multi empty');if(!check(q,q.answer))throw new Error('multi self-check');}
 if(q.ui==='fret'){if(!q.valid)throw new Error('no valid');const d=q.reveal.dots.find(x=>(' '+x.cls+' ').indexOf(' fb-ok ')>=0);if(!d||!q.valid(d.s,d.f))throw new Error('fret self-check');}
 if(g.tap&&q.ui!=='tap')throw new Error('a tap game asked a '+q.ui+' question (kinetic and paper never mix)');
 if(q.ui==='tap'){if(!q.onsets.length||!q.bpm)throw new Error('tap');const r=tapGrade(q,q.onsets.map(o=>o+((q.feel||0)/1000)/(60/q.bpm)));if(!r.ok)throw new Error('tap self');const r2=tapGrade(q,q.onsets.map(x=>x+0.4));if(r2.ok)throw new Error('tap off');}
 if(q.snd){played.length=0;playSnd(q,{sound:true});if(played.some(m=>isNaN(m)||m<20||m>108))throw new Error('snd '+JSON.stringify(q.snd).slice(0,80)+' '+played.slice(0,6));}
 if(q.audio){played.length=0;const d=q.audio();if(!(d>0))throw new Error('audio dur');}
 if(q.ui==='rhywrite'){if(!Array.isArray(q.answer)||!check(q,q.answer.map(e=>({...e}))))throw new Error('rhywrite self '+q.key);const M=q.meter,w=[{t:0,d:q.bars*M}];if(check(q,w)&&!(q.answer.length===1&&!q.answer[0].rest))throw new Error('rhywrite wrong accepted '+q.key);const sh=q.answer.map((e,i)=>({...e}));if(sh.length>1){const a=sh[0],b=sh[1];if(!a.rest&&!b.rest&&a.d!==b.d){const t=a.d;a.d=b.d;b.d=t;b.t=a.d;if(check(q,sh))throw new Error('rhywrite swapped accepted '+q.key);}}}
 if(q.ui==='spell'){if(!Array.isArray(q.answer)||q.answer.length!==q.need||!check(q,q.answer.slice()))throw new Error('spell self '+q.answer);
   const w=q.answer.slice();w[w.length-1]=w[w.length-1][0]==='C'?'D':'C';if(check(q,w))throw new Error('spell wrong passes');
   if(q.answer.filter(n=>/[𝄪𝄫]/u.test(n)).length>1)throw new Error('more than one double accidental '+q.answer);}   /* 23 Nov 2026: the keyboard has 𝄫 and 𝄪; one double accidental may be asked, never two */
 if(!q.explain||!q.prompt||!q.key||!q.label)throw new Error('missing fields');
 /* no program text, undefined, NaN or unknown quality may reach the player (the triadQ name clash, Nov 2026) */
 {const txt=[q.prompt,q.explain,q.label,q.answerText,JSON.stringify(q.answer),JSON.stringify(q.choices||[])].join(' | ');
  if(/=>|function *[(]|undefined|NaN|[[]object /.test(txt))throw new Error('leaked code/undefined in text: '+txt.slice(0,160));
  if(/[A-G][♯♭#b]?[?]/.test(String(q.answerText||q.answer)+' '+JSON.stringify(q.choices||[])+' '+String(q.label)))throw new Error('unknown chord quality: '+String(q.label).slice(0,60));
  /* Roman numerals only in Berklee form: upper case, quality in the symbol (IIm7, V7, IMaj7) */
  {const lc=txt.replace(/<[^>]*>/g,' ').match(/(?<![A-Za-z♭♯])(ii|iii|iv|vi|vii)(°|ø|7|m)?(?![A-Za-z])|(?<![A-Za-z♭♯])i(?= –|°|7)/);if(lc)throw new Error('lower-case numeral "'+lc[0]+'" in: '+txt.slice(0,120));}}
 if(q.after)q.after();
 }catch(e){bad++;if(bad<400)console.log('BAD',g.id,li+1,q.key,e.message);}
}}));}
// play mode conversion
let conv=0;
/* the skill tree (derived from GOALS): a box builds on a box of its own goal in the same or an earlier stage, no cycles; every game has a master standard */
{const sb=m=>{bad++;console.log('SKILL',m);};const anc=id=>{const out=new Set(),st=[...SKBY[id].pre];while(st.length){const p=st.pop();if(p===id){sb('cycle at '+id);return out;}if(!SKBY[p]){sb('unknown pre '+p);continue;}if(!out.has(p)){out.add(p);st.push(...SKBY[p].pre);}}return out;};
 SKILLS.forEach(n=>{if(!SK_TRACKS.some(t=>t[0]===n.tr))sb('track '+n.id);if(n.goal)return;n.pre.forEach(p=>{const q=SKBY[p];if(!q)return sb('unknown pre '+p);if(q.tr!==n.tr)sb(n.id+' builds on another goal’s box '+p);if(!q.goal&&skCol(q)>skCol(n))sb(n.id+' builds on a later box '+p);});anc(n.id);});
 GAMES.forEach(x=>{const s=STD[x.id];if(!s||!(s.acc>=PASS&&s.acc<=1))sb('no master standard for '+x.id);else if(s.flu&&!FLU_GAMES.includes(x.id))sb('time standard on an untimed game '+x.id);});console.log('skills',SKILLS.length);}

/* the goals (20 Nov 2026): five goals of five stages; inside a goal a game's required levels run on from level 1 without a gap (a ladder opens in order), so no
   stage waits on a later one; a level may be in several goals; the appendix (more) names valid ranges that are not already required by that goal */

/* every generator of every level must produce questions when called directly: pickQ swallows throwing generators (a level would silently lose a question type) */
GAMES.forEach(x=>{S.gid=x.id;x.levels.forEach((lv,li)=>lv.g.forEach((gen,gi)=>{let ok=0,err='';for(let t=0;t<30;t++){try{gen();ok++;}catch(e){err=e.message;}}if(!ok){bad++;console.log('GENERATOR THROWS',x.id,'L'+(li+1),'g'+gi,err);}}));});
/* tunes: every phrase parses and fits the guitar; improvise: a line on one note, and a line a half step off the example, must fail */

/* eighth-note lines and chord lengths (Improvise 10–13): the example passes; a half step up, one repeated note, a non-chord tone on a strong slot fail; the turnaround changes chord every two beats */

/* a standard's changes (Improvise 14–15): every form's chords parse, their lengths add up to the form, each chord's scale holds its own chord tones, the example passes, one repeated note fails */

/* tunes in time (Tunes by Ear 7–10): the grid rises and is the running sum of the lengths, the question passes its own grader, a note a full beat late fails on time, every tune has a half and a whole that fit the neck */


/* scale positions: every note is in the key, no step is skipped, patterns stay inside the position; tension grips: every fretted note belongs to the chord and the root is there */

/* the documented cases of the system: C in II is type 1 with F under a first-finger stretch on strings 6 and 1; G in II (type 2) and D in II (type 3) have no stretch; A in II (type 4) stretches the fourth finger */


/* badges: every game has both axes with known values */
/* level details: one note for every level of every game, in one of the two forms, with nothing empty and no leaks */
GAMES.forEach(x=>{const N=LEVEL_NOTES[x.id];if(!N||N.length!==x.levels.length){bad++;console.log('LEVEL_NOTES count',x.id,N&&N.length,'levels',x.levels.length);return;}
  N.forEach((n,i)=>{const full=!!(n.k&&n.w&&n.s&&n.t),add=typeof n.a==='string'&&n.a.length>8;if(full===add||(n.a&&(n.k||n.s))){bad++;console.log('LEVEL_NOTES form',x.id,i+1);}
    const strs=[n.a,n.s,...(n.k||[]),...(n.w||[]),...(n.t||[])].filter(z=>z!==undefined);if(strs.some(z=>typeof z!=='string'||z.length<12||/undefined|NaN|${|=>/.test(z)||/\b(ii|iii|iv|vi|vii)\b/.test(z))){bad++;console.log('LEVEL_NOTES text',x.id,i+1);}
    if(i===0&&!full){bad++;console.log('LEVEL_NOTES: level 1 must be a full note',x.id);}
    for(const f of ['k','w','t'])if(n[f]&&(!Array.isArray(n[f])||!n[f].length)){bad++;console.log('LEVEL_NOTES empty list',x.id,i+1,f);}});});
Object.keys(LEVEL_NOTES).forEach(k=>{if(!GBY[k]){bad++;console.log('LEVEL_NOTES for a game that does not exist',k);}});
/* voicings in use: every grip of a cadence is its chord; rootless grips have the 3rd and 7th and no root; shell+tension stacks are what they say;
   timed strums pass on the beat, fail when late or when a chord is wrong, and ignore a strum in the count-in */

/* Reading's two-note level: the click runs, any click may be the first; the second note belongs on the next click */

/* the lowest notes may be heard an octave up (laptop mic); nothing higher may */

/* count-in questions: what sounds in the count-in is not part of the answer; a note in the first bar proper still is */

/* Scale Runner starts whenever the player does: the same run begun 7 clicks later passes; a run that drifts off the clicks or starts between two clicks fails on time */

/* Along the Neck: every line is in its scale, moves by scale step where it is a scale run, stays on the neck; shifts really leave the position; the rule grader rejects bad lines */

Object.entries(STYLE).forEach(([id,L])=>{if(!GBY[id]||!L.length||L.some(z=>!STYLE_TXT[z])){bad++;console.log('STYLE entry',id);}});
GAMES.forEach(x=>{if(![101,201,301].includes(COURSE[x.id])){bad++;console.log('COURSE missing',x.id);}});CATS.forEach(c=>{if(!GAMES.some(x=>x.cat===c.id&&COURSE[x.id]===101)){bad++;console.log('no 101 game in',c.id);}});
GAMES.forEach(x=>{const b=BADGE[x.id];if(!b||!['life','warm','once'].includes(b[0])||!['core','support','side'].includes(b[1])){bad++;console.log('BADGE missing/bad',x.id,b);}});
/* full notes under every lesson card: present, at least three sections, Berklee numerals only, no code leaks */
GAMES.forEach(x=>{const N=LESSON_NOTES[x.id];if(!N||N.length<({grooves:4,hands:1,beatlab:1}[x.id]||3)){bad++;console.log('LESSON_NOTES missing/short',x.id);return;}const itx=p=>typeof p==='string'?p:Array.isArray(p)?p.join(' '):p.sub?p.sub:p.tip?(Array.isArray(p.tip)?p.tip.join(' '):p.tip):p.tbl?(p.tbl[0]||[]).concat(...p.tbl[1]).join(' ')+' '+(p.cap||''):p.fig?(p.cap||''):'';const txt=' '+N.map(n=>n.h+' '+n.p.map(itx).join(' ')).join(' ')+' ';
  NF.err.length=0;const html=N.map(n=>n.p.map(noteItem).join('')).join('');if(NF.err.length){bad++;console.log('LESSON_NOTES figure',x.id,NF.err.slice(0,4).join(' | '));}if(/nf-err/.test(html)){bad++;console.log('LESSON_NOTES broken figure',x.id);}
  const lc=txt.match(/[^A-Za-z](ii|iii|iv|vi|vii)[^A-Za-z]/);if(lc){bad++;console.log('LESSON_NOTES lower-case numeral',x.id,lc[0]);}if(/[^A-Za-z]undefined[^A-Za-z]|[^A-Za-z]NaN[^A-Za-z]|=>|function[(]/.test(txt)){bad++;console.log('LESSON_NOTES code leak',x.id);}});
/* continuous levels: every spec yields sane bars (hits ascending inside the bar, notation present), clicks boolean, tempos numeric */
GAMES.forEach(x=>x.levels.forEach((lv,i)=>{if(!lv.c)return;const c=lv.c,M=c.meter||4;for(let k=0;k<24;k++){let b;try{b=c.bar(k,M);}catch(e){bad++;console.log('GROOVE throws',x.id,i+1,e.message);return;}
  if(!b||!Array.isArray(b.on)||!Array.isArray(b.ev)){bad++;console.log('GROOVE bar shape',x.id,i+1,k);return;}for(let j=0;j<b.on.length;j++){const o=b.on[j];if(!(o>=0&&o<M)||(j&&o<=b.on[j-1])){bad++;console.log('GROOVE hits',x.id,i+1,k,JSON.stringify(b.on));return;}}
  if(c.click&&typeof c.click(k,0)!=='boolean'){bad++;console.log('GROOVE click',x.id,i+1);}if(c.bpm2&&!(c.bpm2(k,100)>=40)){bad++;console.log('GROOVE bpm2',x.id,i+1);}if(c.feel&&typeof c.feel(k)!=='number'){bad++;console.log('GROOVE feel',x.id,i+1);}}}));
/* the road map: every chart unrolls to the order written out by hand; a played chart has no two bars alike and every aksak bar fills its meter */
{const want={rep:'1 2 3 4 1 2 3 4 5 6 7 8',rep2:'1 2 3 4 5 6 3 4 5 6 7 8',end1:'1 2 3 4 1 2 3 5 6 7 8',end2:'1 2 3 4 1 2 5 6 7 8 9 10 11 12',dcfine:'1 2 3 4 5 6 7 8 1 2 3 4',dsfine:'1 2 3 4 5 6 7 8 3 4 5 6',dscoda:'1 2 3 4 5 6 7 8 3 4 5 6 9 10 11 12',dccoda:'1 2 3 4 5 6 7 8 1 2 3 4 9 10 11 12',full:'1 2 3 1 2 4 5 6 7 8 5 6 9 10 11 12'};
 for(const k of Object.keys(CHARTS)){const o=chartOrder(CHARTS[k]).map(w=>w+1).join(' ');if(o!==want[k]){bad++;console.log('CHART order',k,o);}if(!CHART_TXT[k]){bad++;console.log('CHART text',k);}if(CHARTS[k].n%4){bad++;console.log('CHART lines',k);}
  for(let l=0;l*4<CHARTS[k].n;l++){const sg=chartSigns(CHARTS[k],l,4);if(sg.some(s=>s.b<0||s.b+(s.len||1)>4)){bad++;console.log('CHART sign off the line',k,l);}}}
 if(Object.keys(want).length!==Object.keys(CHARTS).length){bad++;console.log('CHART untested template');}
 for(let i=0;i<40;i++)for(const k of Object.keys(CHARTS)){const ch=mkChart(k,['q','ee','h','r','re']);const sig=ch.bars.map(b=>JSON.stringify(b.on));if(ch.bars.length!==ch.n||new Set(sig).size!==ch.n){bad++;console.log('CHART bars alike',k);break;}}
 GBY.aksak.levels.forEach((lv,i)=>[lv.c].concat(lv.c.alt||[]).forEach(c=>{const M=c.groups.reduce((a,b)=>a+b,0);if(c.meter!==M||!c.groups.every(g=>g===2||g===3)){bad++;console.log('AKSAK groups',i+1);}for(let k=0;k<12;k++){const b=c.bar(k,M),tot=b.ev.reduce((a,e)=>a+e.d,0);if(Math.abs(tot-M)>1e-6){bad++;console.log('AKSAK bar length',i+1,tot,M);break;}}}));}
/* ear and solfège additions: sight-singing lines are in their key, sit where they are written and never repeat a note; a melody dictation fails on one wrong degree;
   sung arpeggios never repeat a note across a chord change; every harmonised bar fits exactly its own chord; an inverted chord has the named tone in the bass */

/* Scale Runner, the run forms: from the tonic (starts and ends on the lowest tonic, touches the top and the bottom note, covers every note, never skips);
   one octave tonic to tonic; to the 7th (thirteen notes, chord tones on the beats); the other scales stay inside their set and inside the major type's frets;
   one octave from any root: the root is under the named finger, and with the second finger on strings 6 or 5 there is no stretch */

/* modes: every scale has one label per note and holds its chord; its colour notes are its own; it equals its parent scale from the parent's root;
   bright to dark lowers one note a half step each time; the careful notes are the textbook ones; the octave path climbs inside six frets;
   an improvised line fails outside the scale, without the colour note, on a repeated note or on a landing note outside the chord */

/* the harmony-book levels: the facts behind them */

/* Reading: a line in a key holds only notes of that key, shows its signature and no accidental; a line with one accidental has exactly one */

/* whole forms: the right number of bars, every symbol parses, every form in WHOLE exists; a harmonised melody: each top note is a tone of its chord and the top of its grip */

/* John's lean ladders: the played triad drill is nine notes of the chord, three different inversions climbing or falling, no note twice in a row */

/* Scale Runner weights: the tonic under finger 1 or 2 on string 6 or 5 in C at positions II, III, VII, VIII and not at V, IX, X, XII; those are drawn more often, none is dropped */

/* the blues route: the five boxes of A minor pentatonic are the standard shapes; every box is two notes a string, twelve rising notes of the scale; the blues scale and the
   major pentatonic in a box hold only their notes; bends in the key start on the named degree; the lick book has no note twice in a row and stays in the blues vocabulary;
   Phrase and Space: the example passes, and a note in the rest, a changed repeat, an unchanged ending, an answer off the chord, a wrong landing and a note outside the scale fail */

/* the score engine (Sight Reading, 20 Nov 2026): splitting into written values, bar memory for accidentals, ties, tuplets, the checker itself */

/* Sight Reading (20 Nov 2026): every generator. The written page read back as a reader would (signature, then the bar's own signs) gives the pitch played; bars fill their meters;
   targets lie in the position and the key; no pitch twice in a row; a perfect take passes, one wrong note fails, one note a beat late fails (long lines: one late note over the allowance) */

/* Sight Reading pages (phase 5): generated pages over real changes (strong beats on chord tones, the A sections equal, position, the last note 1 3 or 5),
   a thousand and more pages through scoreCheck; the road map (a wrong turn fails, every written bar different); every written tune page clean */

/* ===== THE SIX SETS OF LEVELS FROM THE COURSE NOTES (22 Nov 2026) ===== */
/* item 1: triad diagonals (Triad Shapes) */

/* item 2: connect the arpeggios (Arpeggio Runner) */

/* item 3: enclosures (Arpeggio Runner) */
   /* 22 Nov 2026: level 4 inserted (REORDERS27) */
/* items 5 and 6: the pentatonic ladder (Blues Boxes) and one octave three times (Along the Neck) */

/* ===== THE REVIEW OF JOHN'S GAMES (22 Nov 2026, brief .claude/john-audit-brief.md) ===== */

/* ===== THE REVIEW OF THE EAR GAMES: BUILD 1 (23 Nov 2026, brief .claude/ear-build-1.md) ===== */

/* ===== THE REVIEW OF THE EAR GAMES: BUILD 2 (23 Nov 2026, brief .claude/ear-build-2.md) ===== */

/*E3SW_BEGIN*//* ============ THE REVIEW OF THE EAR GAMES: BUILD 3 (23 Nov 2026): chords as a guitarist plays them, real lines, real meters ============ */

/*E3SW_END*/
/*E4SW_BEGIN*//* ============ THE REVIEW OF THE EAR GAMES: BUILD 4 (23 Nov 2026): singing from the page, intonation, the outer voices ============ */

/*E4SW_END*/
/* ============ THE REVIEW OF THE THEORY GAMES: BUILD 1 (23 Nov 2026) ============
   right answers that were marked wrong, one chord-scale table, every spelling askable, functional numerals. No backticks and no template slots in this block: it lives inside the sweep's own template string. */

/* ============ THE REVIEW OF THE THEORY GAMES: BUILD 2 (23 Nov 2026) ============
   the wider material of Harmony & Analysis, two devices in one line, minor keys, eight bars read, the key of the moment; Chord-Scale Reflex: entered spellings, tensions, the scale of a chord whose function is found.
   No backticks and no template slots in this block: it lives inside the sweep's own template string. */

/* ============ THE REVIEW OF THE THEORY GAMES: BUILD 3 (23 Nov 2026) ============
   Chord Spelling: the reverse question from an inversion, symbols and look-alikes on every root, slash chords, the dominant colours (11), the 3rd and the 7th (12).
   Intervals & Keys: fifteen major scales, inversion on notes, below a note and beyond the octave (8), the minor scales in every key (9).
   The chords of the natural minor key in the chord-scale table; the chain of II - V cadences in the key of the moment.
   Every answer is recomputed here from letters and half steps, without the app's chord and scale functions.
   No backticks and no template slots in this block: it lives inside the sweep's own template string. */

/* ============ ARPEGGIO RUNNER'S FULL NOTES (24 Nov 2026, brief .claude/arp-notes-brief.md) ============
   The text is a textbook on arpeggios that names, at the end of every chapter, the levels that practise it. Checked here: every “In the games” line names
   only levels that exist, by their real names; every neck diagram has its own title; Maj7 is never written maj7; a comparison row differs from its neighbour
   by one dot moved one fret on one string; the worked blues and tune use the chords of the stored forms and no others; the text does not talk about the game
   outside the “In the games” lines and the chapter of that name. (No backslash and no backtick in this block: it sits inside the sweep's template string.) */

/*SPRSW_BEGIN*/
/* ============ OSJ: WHAT FRETWISE TAKES FROM A GUITAR WORKBOOK (24 Nov 2026) ============
   (No template literal and no backslash in this block: it sits inside the sweep's template string.) */

/*SPRSW_END*/
/*RDSW_BEGIN*/
/* RHYTHM DICTATION (25 Nov 2026): the sixteen levels, their vocabularies and meters, every bar writable with the writer's values, the grading, distinct items,
   the move tables, and the move itself on a made-up store */

/*RDSW_END*/
/*GMSW_BEGIN*/
/* tap matching in the continuous games (26 Nov 2026): one missed note in a run of sixteenths at 60 does not shift the taps after it onto the notes before them */
{const keep=GR;GR={started:true,done:false,bpm:60,res:0,extras:[],bi:0,hold:0,holdFrom:0,c:{},onsets:Array.from({length:16},(_,i)=>({t:i*250,hit:null,off:null}))};
 GR.onsets.forEach((o,i)=>{if(i===5)return;const t=o.t-20;while(GR.res<GR.onsets.length&&GR.onsets[GR.res].t+250<t){if(GR.onsets[GR.res].hit===null)GR.onsets[GR.res].hit=false;GR.res++;}grooveMatch(t);});
 if(GR.onsets.some((o,i)=>i!==5&&(!o.hit||o.off!==-20))||GR.onsets[5].hit||GR.extras.length){bad++;console.log('GROOVE matching: a missed note shifts the taps after it',GR.onsets.map(o=>o.hit?o.off:'miss').join(' '));}
 GR=keep;}
/*GMSW_END*/
/*RDSW_BEGIN*/
{const sb=m=>{bad++;console.log('RHYDICT',m);};const D=GBY.rhydict,RT=GBY.rhytheory;
 if(!D||D.levels.length!==16)sb('sixteen levels');if(!RT||RT.levels.length!==8||RT.name!=='Rhythm Theory')sb('Rhythm Theory keeps eight levels');
 if(RT&&RT.levels.some(l=>/ictation/.test(l.n)))sb('a dictation level left in Rhythm Theory');
 const NAMES=['Whole, half, quarter','Eighth notes','Eighth rests and off-beats','Ties and dots','3/4','Syncopation I','Syncopation II: ties into the beat','Eighth-note triplets','Quarter-note triplets','Sixteenths','Dotted eighth and sixteenth','Sixteenth rests','6/8','Swing','Two bars','Two bars: everything'];
 NAMES.forEach((n,i)=>{if(D.levels[i].n!==n)sb('level '+(i+1)+' named '+D.levels[i].n);});
 if(GAMES.findIndex(x=>x.id==='rhydict')!==GAMES.findIndex(x=>x.id==='rhytheory')+1)sb('placed right after Rhythm Theory');
 if(D.tap||D.mic||COURSE.rhydict!==201||BADGE.rhydict[0]!=='life'||BADGE.rhydict[1]!=='core'||!STD.rhydict||STD.rhydict.acc!==0.9||STD.rhydict.flu||STYLE.rhydict||!SHORTN.rhydict)sb('registries');
 /* the writer, as rwAdd works */
 const sim=(q,keys)=>{const W={ev:[],dot:false,rest:false,tie:false,trip:0,tsum:0},cap=q.bars*q.meter,wu=q.wu||1;for(const k of keys){if(k==='.'){W.dot=true;continue;}if(k==='r'){W.rest=true;continue;}if(k==='_'){W.tie=true;continue;}if(k==='t'){W.trip=1;W.tsum=0;continue;}
   let d=RW_VAL[k]*(W.dot?1.5:1)*wu;if(W.trip)d=d*2/3;const t=W.ev.reduce((a,e)=>a+e.d,0);if(t+d>cap+1e-6)return null;const last=W.ev[W.ev.length-1];
   if(W.tie&&last&&!last.rest&&!last.tup&&!W.trip)last.d+=d;else W.ev.push({t,d,rest:W.rest?1:undefined,tup:W.trip||undefined});if(W.trip){W.tsum+=d;if(Math.abs(W.tsum-Math.round(W.tsum))<1e-6){W.trip=0;W.tsum=0;}}W.dot=false;W.rest=false;W.tie=false;}return W.ev;};
 const VK=['w','h','q','e','s'],plain=v=>VK.find(k=>Math.abs(RW_VAL[k]-v)<1e-6),dotted=v=>VK.find(k=>Math.abs(RW_VAL[k]*1.5-v)<1e-6);
 /* keys that write the answer; tieDots: every dotted value as the value and a tie (q. = q _ e) */
 const keysOf=(q,tieDots)=>{const out=[],wu=q.wu||1,ev=q.answer.slice().sort((a,b)=>a.t-b.t);let inTrip=0;
   for(const e of ev){const pre=e.rest?['r']:[];if(e.tup){if(inTrip!==e.tup){out.push('t');inTrip=e.tup;}const k=plain(e.d/wu*1.5);if(!k)return null;out.push(...pre,k);continue;}inTrip=0;const v=e.d/wu;
     if(plain(v)){out.push(...pre,plain(v));continue;}if(dotted(v)&&!(tieDots&&!e.rest)){out.push(...pre,'.',dotted(v));continue;}
     let r=v,first=true;while(r>1e-6){const k=VK.find(k=>RW_VAL[k]<=r+1e-6);if(!k)return null;out.push(...(e.rest?['r']:first?[]:['_']),k);r-=RW_VAL[k];first=false;}}return out;};
 const MET={5:[3],13:[6],16:[3,4,6]};
 for(let L=1;L<=16;L++){const keys=new Set(),allowed=new Set(RD_V[L].concat(['q']));let n=0,dots=0;
   D.levels[L-1].g.forEach((gen,gi)=>{for(let i=0;i<Math.ceil(300/D.levels[L-1].g.length);i++){const q=gen();n++;keys.add(q.key);
     const M=q.meter,ms=MET[L]||[4];if(!ms.includes(M))sb(L+': meter '+M);if(q.swing&&L!==14&&L!==16)sb(L+': swing');if(L===14&&!q.swing)sb('14 not swung');if((L>=15)!==(q.bars===2))sb(L+': bars '+q.bars);
     if(M===6?q.rdCells.some(c=>!RD68[c]):q.rdCells.some(c=>!allowed.has(c)))sb(L+': a cell outside the level '+q.rdCells.join(' '));
     if(M===6&&(q.wu!==2||q.rdBpm>60||q.key.indexOf('rd-6-')!==0))sb(L+': 6/8 unit, tempo or key');if([10,11,12].includes(L)&&q.rdBpm>80)sb(L+': sixteenths over 80');
     /* the bar fills its meter, no gap, no overlap, nothing across a bar line */
     const ev=q.answer.slice().sort((a,b)=>a.t-b.t);let t=0;ev.forEach(e=>{if(Math.abs(e.t-t)>1e-6)sb(L+': gap or overlap '+q.key);const b0=Math.floor(e.t/M+1e-9);if(e.t+e.d>(b0+1)*M+1e-6)sb(L+': across the bar line '+q.key);t=e.t+e.d;});
     if(Math.abs(t-q.bars*M)>1e-6)sb(L+': bar not full '+q.key);if(!ev.some(e=>!e.rest))sb(L+': no note');
     /* writable: the writer's keys give back a bar the grader marks right; the same with ties for the dots; a whole-note bar and two values swapped fail */
     const k1=keysOf(q,false),w1=k1&&sim(q,k1);if(!w1||!check(q,w1))sb(L+': not writable '+q.key+' '+(k1||[]).join(''));
     const k2=keysOf(q,true),w2=k2&&sim(q,k2);if(!w2||!check(q,w2))sb(L+': tied spelling fails '+q.key);if(k2&&k1&&k2.join()!==k1.join())dots++;
     if(!(ev.length===1&&!ev[0].rest)&&check(q,[{t:0,d:q.bars*M}]))sb(L+': a whole-bar note passes '+q.key);
     const j=ev.findIndex((e,i)=>i<ev.length-1&&!e.rest&&!ev[i+1].rest&&!e.tup&&!ev[i+1].tup&&Math.abs(e.d-ev[i+1].d)>1e-6);
     if(j>=0){const sw=ev.map(e=>({...e}));const a=sw[j].d;sw[j].d=sw[j+1].d;sw[j+1].d=a;sw[j+1].t=sw[j].t+sw[j].d;if(check(q,sw))sb(L+': two values swapped pass '+q.key);}
     if(/undefined|NaN/.test(q.prompt+q.explain+q.answerText+q.label))sb(L+': text '+q.key);
     /* a half rest only on beat 1 or 3 of 4/4; one bar of clicks before the first note can sound */
     if(M===4&&ev.some(e=>e.rest&&e.d>=2&&Math.abs(e.t%2)>1e-6))sb(L+': a half rest off beats 1 and 3 '+q.key);
     if(i===0){const tk=[],nt=[],o1=Piano.tick,o2=Piano.note;Piano.tick=t=>tk.push(t);Piano.note=(m,t)=>nt.push(t);q.audio();Piano.tick=o1;Piano.note=o2;const cin=M===6?2:M;
       if(tk.length!==cin+(M===6?2:M)*q.bars||Math.min(...nt)<tk.slice().sort((x,y)=>x-y)[cin]-1e-6)sb(L+': no bar of clicks before the bar '+q.key);}}});
   if(keys.size<12)sb(L+': only '+keys.size+' distinct bars in '+n);if([4,5,13].includes(L)&&!dots)sb(L+': no dotted value to spell with a tie');}
 /* goals: every Rhythm Theory step inside 1 to 8, every Rhythm Dictation step inside 1 to 16 */
 GOAL_KEYS.forEach(k=>GOALS[k].stages.forEach(st=>st.steps.concat(GOALS[k].more||[]).forEach(z=>{if(z[0]==='rhytheory'&&z[2]>8)sb('goal '+k+' rhytheory '+z[1]+'-'+z[2]);if(z[0]==='rhydict'&&z[2]>16)sb('goal '+k+' rhydict');})));
 console.log('rhydict checked');}
/*RDSW_END*/
/*RBB_BEGIN*/
{const sb=m=>{bad++;console.log('RBB',m);};const nm=GBY.rhyread.levels.map(l=>l.n);
 const want={16:'Switching grids',17:'Rests and dots inside the grids',18:'Everything so far, in 4/4',19:'6/8, with sixteenths',20:'Cut time',21:'Everything so far',22:'Broken triplets',23:'Everything',24:'Road map, played',25:'12/8',26:'Sixteenth-note triplets',27:'5/4 and 3/8',28:'Changing meters',29:'Accented eighth notes',31:'Accented sixteenths'};if(nm.length!==31)sb('Reading Rhythm has '+nm.length+' levels');
 Object.entries(want).forEach(([L,n])=>{if(nm[L-1]!==n)sb('level '+L+' is '+nm[L-1]+', not '+n);});
 [21,23].forEach(L=>GBY.rhyread.levels[L-1].g.forEach(g=>{for(let i=0;i<30;i++){const q=g();if(/12.8|5.4|3.8|6.8/.test(q.prompt||'')){sb('level '+L+' asks a moved meter');break;}}}));}
{const sb=m=>{bad++;console.log('GRID',m);};const gridOf=es=>es.length===1&&Math.abs(es[0].d-1)<1e-6&&!es[0].tup?'?':es.some(e=>e.tup)?'t':es.some(e=>Math.abs(e.d*2-Math.round(e.d*2))>1e-6||Math.abs(e.t*2-Math.round(e.t*2))>1e-6)?'s':'e';
 const c16=grooveSpec('rhyread',16),c17=grooveSpec('rhyread',17);if(!c16||!c17)sb('no spec');else{const seen={line:0,half:0,other:0};let prevLast=null;
  for(let k=0;k<400;k++){const b=c16.bar(k,4),tot=b.ev.reduce((a,e)=>a+e.d,0);if(Math.abs(tot-4)>1e-6){sb('16: a bar of '+tot+' beats');break;}if(b.ev.some(e=>e.rest||e.d===.75||e.d===1.5)){sb('16: a rest or a dot');break;}
   if(b.ev.some(e=>Math.floor(e.t+1e-6)!==Math.floor(e.t+e.d-1e-6)&&e.d<=1)){sb('16: a figure crosses a beat');break;}
   const gs=[0,1,2,3].map(a=>gridOf(b.ev.filter(e=>e.t>=a-1e-6&&e.t<a+1-1e-6)));if(k%2===0&&prevLast&&gs[0]===prevLast&&gs[0]!=='e'&&gs[0]!=='?')sb('16: a line starts on the grid the last ended on');
   if(k%2===0){const nb=c16.bar(k+1,4),gs2=[0,1,2,3].map(a=>gridOf(nb.ev.filter(e=>e.t>=a-1e-6&&e.t<a+1-1e-6))),all=gs.concat(gs2);
     const nq=a=>new Set(a.filter(x=>x!=='?')).size;if(nq(all)===1)seen.line++;else if(nq(gs.slice(0,2))===1&&nq(gs.slice(2))===1&&nq(gs)===2)seen.half++;else seen.other++;prevLast=gs2[3];k++;}}
  if(!seen.line||!seen.half||!seen.other)sb('16: not every way of changing occurs '+JSON.stringify(seen));
  for(let k=0;k<40;k+=2){const a=c17.bar(k,4),b=c17.bar(k+1,4),ga=gridOf(a.ev),gb=gridOf(b.ev);if(ga!==gb&&ga!=='e'&&gb!=='e'&&ga!=='?'&&gb!=='?'){sb('17: the grid changes inside a line');break;}}}}
/*RBB_END*/
/* ===== THE READING BUILD, PHASE A (26 Nov 2026): a long take is graded by its share; a scan before the count-in ===== */
/*RBA_BEGIN*/

/*RBA_END*/
/*RBB_BEGIN*/
/* the reading build, phase B (26 Nov 2026): Reading Rhythm's new order, REORDERS30 a permutation, goal R's rhythm steps, the round generators of the two "everything" levels free of the meters that moved out */

/* the grid levels (27 Nov 2026): 16 Switching grids (no rest, tie or dot; every bar fills 4/4; over 400 bars all three ways of changing occur: a grid held for two bars, a change on beat 3, a change on another beat; a line never starts on the grid the last ended on), 17 one grid a line with rests and dots; REORDERS32 */

/*RBB_END*/
/*RBC_BEGIN*/
/* the reading build, phase C (26 Nov 2026): Sight Reading 3–23 ask long lines. Over 600 draws a level (pickGen, as pickQ draws): levels 3–12 about two in three four bars,
   13–23 about half eight bars and a third four; every long line keeps the rules of srLineQ (no pitch twice in a row, no A B A B A, a natural only where the level has one,
   bars filled, the page read back = the targets through the SIGHTREAD block), 16 slots or more carry the share rule, the item keys of long lines name their bars */

/*RBC_END*/
/*RCC_BEGIN*/
/* Chart Reading (26 Nov 2026, reading brief phase D): ten levels and their registries; every chart's bars fill the bar (a push spills into the next bar exactly where its figure starts);
   every chord has a grip; the grid is the written strums, never closer than a beat; a perfect take passes; under 8 strums one wrong chord fails; from 8 the share rule (16 strums:
   one wrong passes, two fail); every strum half a beat late fails; a road map played straight through fails; item keys hold no key name; 12 items or more a level in 300 draws */

/*RCC_END*/
/*SHEET_BEGIN*/
/* Scale Runner on the user's seven-shape sheet (27 Nov 2026): every key's positions are the seven of the sheet (types 1 1A 1C 2 3 4 4B), the tonic never under the third finger;
   C in position III plays D on string 3 at fret 7 (Scale Runner only; Reading keeps string 2 fret 3); no level but “Twelve keys in one position” asks another type */

/*SHEET_END*/
/*YTGSW_BEGIN*/
 /* YouTube Notes of a game (27 Nov 2026): every entry renders, has a title, a channel, a level, a video id listed in videos/<channel>/_list.tsv (when the folder is present),
    3 to 8 references rising inside the video's length, no maj7, no lower-case numerals, no em dashes, every neck diagram titled, NF.err empty */
 
/*YTGSW_END*/
/*SLB_BEGIN*/
/* THE SCALE LESSONS BUILD (28 Nov 2026, brief .claude/scale-lessons-brief.md). No template literals and no backslashes in this block. */

/*SLB_END*/
/*CMBSW_BEGIN*/
 /* Combined Notes (28 Nov 2026): one book from a game's full notes and its YouTube Notes. Only Scale Runner has one. Every chapter renders, titles are unique,
    every item names its sources (the full notes, or a video of the game's YouTube Notes with a time inside it), a pointer to another chapter names an earlier one,
    every chapter ends with an "In the games" line, no maj7, em dash, lower-case numeral, clock time or broken value, every neck titled, NF.err empty, every lesson used */
 
/*CMBSW_END*/
/*PADSW_BEGIN*/
/* the pads (phase B): the layout table, the hands, the default map, the keys, and the one entry point for presses and releases */
{const pb=m=>{bad++;console.log('PADS',m);};
 if(PAD_LAYOUT.length!==16||PAD_LAYOUT.some(v=>!PAD_VOICE[v]))pb('layout: sixteen pads, every voice named');
 const want='A K K B C S S C O P R O X T1 T2 D';if(PAD_LAYOUT.join(' ')!==want)pb('layout is not the brief table '+PAD_LAYOUT.join(' '));
 if(Object.keys(PAD_VOICE).length!==12||Object.keys(PAD_VOICE).some(v=>!PAD_LAYOUT.includes(v)))pb('twelve voices, each on a pad');
 for(let p=1;p<=16;p++){if(padHand(p)!==(((p-1)%4)<2?'L':'R'))pb('hand of pad '+p);}
 if(padsOfVoice('K').join()!=='2,3'||padsOfVoice('S').join()!=='6,7'||padsOfVoice('C').join()!=='5,8'||padsOfVoice('O').join()!=='9,12')pb('voices on two pads');
 const ks=Object.values(PAD_KEYS);if(ks.length!==16||new Set(ks).size!==16||Object.values(PAD_KEYCODE).sort((a,b)=>a-b).join()!==ks.slice().sort((a,b)=>a-b).join())pb('sixteen keys for sixteen pads');
 if(PAD_KEYS.z!==1||PAD_KEYS.v!==4||PAD_KEYS.a!==5||PAD_KEYS.q!==9||PAD_KEYS['1']!==13||PAD_KEYS['4']!==16)pb('key rows');
 if(Object.keys(KIT_INST).sort().join()!==Object.keys(PAD_VOICE).sort().join())pb('the kit has every voice');
 const sv=STORE.pads;STORE.pads={mute:true};const m=padStore().map;for(let i=0;i<16;i++)if(m[36+i]!==i+1)pb('default map note '+(36+i));
 const got=[];PADS.route=(k,p,v,t)=>got.push(k+':'+p+':'+v+':'+t);padPress(6,90,1000);padPress(17,90,1);padPress(3,300,1200);padRelease(6,1100);PADS.route=null;
 if(got.join(' ')!=='press:6:90:1000 press:3:127:1200 release:6:0:1100')pb('padPress/padRelease route '+got.join(' '));if(!STORE.pads.seen)pb('a press marks the pads as seen');
 if(VEL.acc!==25||VEL.ghost!==45||VEL.loud!==85||VEL.even!==20)pb('VEL');STORE.pads=sv;}
/*PADSW_END*/
/*PADC_BEGIN*/
/* phase C: the input mapping (keys until a pad has been pressed, then pads; an explicit choice wins), every tap game two inputs, Two Hands too; the accent measure in velocity; the on-time window */
{const pc=m=>{bad++;console.log('PADS C',m);};const sv=STORE.pads;
 GAMES.filter(x=>x.tap).forEach(x=>{if(!dualMode(x.id))pc('two inputs '+x.id);const g=G(x.id),o=g.opts;g.opts={};STORE.pads={};if(guitarMode(x.id))pc('keys before any pad '+x.id);
   STORE.pads={seen:true};if(!guitarMode(x.id))pc('pads once seen '+x.id);g.opts={tapMic:false};if(guitarMode(x.id))pc('an explicit Keys wins '+x.id);g.opts=o;});
 STORE.pads=sv;
 const hs=[];for(let i=0;i<16;i++)hs.push({acc:i%4===0,lv:i%4===0?110:70});const a=accentDb(hs);if(a!==40)pc('accent measure '+a);
 if(accentDb(hs.slice(0,8))!==null)pc('accent measure needs four of each');
 if(PAD_ON!==80)pc('PAD_ON');
 GAMES.forEach(x=>x.levels.forEach((lv,i)=>{if(lv.c&&(lv.c.acc||lv.c.accRead)&&!lv.g.every(gen=>{const q=gen();return q.mic;}))pc('accent level not pads only '+x.id+' '+(i+1));}));}
/*PADC_END*/
/*BEATSW_BEGIN*/
/* phase D: Grooves, Hands, Beat Lab. Each check was proved once by breaking the code. */
{const db=m=>{bad++;console.log('BEATS',m);};const st=(p,v)=>gridSteps(p,v).join(),EV='0,2,4,6,8,10,12,14',ALL='0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15';
 /* every Grooves pattern: its level's voices on the stated steps, no kick on a snare step */
 const WANT={1:[p=>st(p,'S')==='4,12'&&(st(p,'K')==='0,8'||['0,6,8','0,8,10','0,8,14'].includes(st(p,'K')))&&!p.lanes.C],2:[p=>st(p,'K')==='0,8'&&st(p,'S')==='4,12'&&st(p,'C')===EV],
  3:[p=>st(p,'S')==='4,12'&&st(p,'C')===EV&&gridHas(p,'K',0)&&gridSteps(p,'K').length>=2&&gridSteps(p,'K').length<=4&&gridSteps(p,'K').every(i=>[0,6,8,10,14].includes(i))],
  4:[p=>st(p,'C')===ALL&&st(p,'S')==='4,12'],5:[p=>st(p,'K')==='0,4,8,12'&&st(p,'P')==='4,12']};
 for(let L=1;L<=5;L++){const sp=GBY.grooves.levels[L-1].c,seen=new Set();GV_SW[L]={};for(let k=0;k<8*60;k+=8){const b=sp.bar(k,4),p=b.pat;seen.add(JSON.stringify(p.lanes));
   if(!WANT[L].every(f=>f(p)))db('grooves '+L+' pattern '+JSON.stringify(p.lanes));if(gridSteps(p,'K').some(i=>gridHas(p,'S',i)))db('grooves '+L+' a kick on a snare step');
   if(L===4&&!['0,8',''].includes('')&&0)db('');if(L===4&&!(st(p,'K')==='0,8'||WANT[3][0](Object.assign({},p,{lanes:Object.assign({},p.lanes,{C:gridPat({C:GV_EVEN}).lanes.C})}))))db('grooves 4 kick');
   if(L===5){const o=st(p,'O'),c=st(p,'C');if(!((o===''&&c==='')||(o==='2,6,10,14'&&c==='')||(o==='2,6,10,14'&&c==='0,4,8,12')))db('grooves 5 hats '+o+' / '+c);}
   const hits=b.hits;if(hits.length!==Object.values(p.lanes).join('').split('x').length-1)db('grooves hits');if(!/^gv-\d-[\d.]+-[\w+.]+$/.test(sp.key(k))||/\d{2,3}bpm/.test(sp.key(k)))db('grooves key '+sp.key(k));
   if(b.pat!==sp.bar(k+7,4).pat)db('grooves: a pattern is held for eight bars');}
  if(L===3&&seen.size<8)db('grooves 3: only '+seen.size+' different bars');}
 /* Hands: the expected hits carry the stated hand */
 for(let L=1;L<=3;L++){const sp=GBY.hands.levels[L-1].c;GV_SW['h'+L]={};if(!sp.useHand)db('hands '+L+' without hands');
  for(let k=0;k<64;k++){const b=sp.bar(k,4),hs=b.hits,i=L===3?Math.floor(k/8)%2:Math.floor(k/8)%(L===1?2:4);if(hs.some(x=>x.h!=='L'&&x.h!=='R'))db('hands '+L+': a hit without a hand');
   if(L===1){const c=hs.filter(x=>x.v==='C');if(c.some((x,j)=>x.h!==(j%2?'L':'R'))||c.length!==(i?16:8))db('hands 1: R L R L '+c.map(x=>x.h).join(''));}
   if(L===2){const want=i<2?'R':'L',n=i%2?16:8;if(hs.some(x=>x.h!==want||x.v!=='C')||hs.length!==n)db('hands 2: one hand '+want);}
   if(L===3){const hat=i?'L':'R';if(hs.some(x=>x.v==='C'&&x.h!==hat)||hs.some(x=>x.v==='S'&&x.h===hat)||hs.filter(x=>x.v==='C').length!==8)db('hands 3: steady hat '+hat);}}
  if(L===1&&!sp.even)db('hands 1: evenness');}
 {const sp=GBY.hands.levels[1].c;if(sp.bpm2(9,72)!==56||sp.bpm2(1,72)!==72)db('hands 2: sixteenths at three quarters of the tempo');}
 /* Beat Lab: every answer passes its own check, one changed cell fails; the hats cycle; level 1 in eight steps */
 for(let L=1;L<=3;L++)for(let i=0;i<200;i++){const q=GBY.beatlab.levels[L-1].g[0]();if(!blCheck(q,q.answer))db('beatlab '+L+' self '+q.key);
   const v=R(q.grid.edit),j=ri(0,q.answer[v].length-1),w=Object.assign({},q.answer);w[v]=w[v].slice(0,j)+(w[v][j]==='x'?'.':'x')+w[v].slice(j+1);if(blCheck(q,w))db('beatlab '+L+' one cell changed passes '+q.key);
   if(!/^bl-[123]-/.test(q.key)||(L===3&&!/^bl-3-(move3|add4|hatq|hat16|open4|half|floor)-/.test(q.key)))db('beatlab key '+q.key);
   if(L===1&&(q.grid.steps!==8||q.grid.edit.join()!=='K,S'||q.grid.start.lanes.K!=='........'||q.grid.start.lanes.C!=='xxxxxxxx'))db('beatlab 1 grid');
   if(L===2&&(q.grid.edit.join()!=='C,O'||q.grid.start.lanes.C.includes('x')||!q.grid.start.lanes.K.includes('x')))db('beatlab 2 grid');
   if(!(q.audio()>0))db('beatlab audio');}
 /* every instruction of level 3 gives the stated cells */
 {const b=gridPat({K:[0,8],S:[4,12],C:GV_EVEN});b.lanes.O='.'.repeat(16);const ex={move3:p=>st(p,'K')==='0,6',add4:p=>st(p,'K')==='0,8,14',hatq:p=>st(p,'C')==='0,4,8,12',hat16:p=>st(p,'C')===ALL,
   open4:p=>st(p,'C')==='0,2,4,6,8,10,12'&&st(p,'O')==='14',half:p=>st(p,'S')==='8'&&st(p,'K')==='0',floor:p=>st(p,'K')==='0,4,8,12'};
  for(const op of Object.keys(BL_OPS)){const a=blOp(b,op);if(!ex[op]||!ex[op](a))db('instruction '+op+' '+JSON.stringify(a.lanes));if(op!=='half'&&op!=='floor'&&op!=='move3'&&op!=='add4'&&st(a,'S')!=='4,12')db('instruction '+op+' moved the snare');}
  for(const op of Object.keys(BL_OPS)){let n=0;for(let i=0;i<300&&n<1;i++){const q=GBY.beatlab.levels[2].g[0]();if(q.key.split('-')[2]===op)n++;}if(!n)db('instruction never asked '+op);}}
 /* the grid: one row per voice in use, top to bottom, the counts above */
 {const h=gridSVG(gridPat({K:[0,8],S:[4,12],C:GV_EVEN,O:[14]}));const ix=['Open hat','Closed hat','Snare','Kick'].map(n=>h.indexOf('>'+n+'<'));if(ix.some(x=>x<0)||ix.some((x,i)=>i&&x<ix[i-1])||h.includes('>Clap<'))db('grid rows');
  if((h.match(/class="gr-cell on"/g)||[]).length!==13||!h.includes('>e<')||!h.includes('>a<'))db('grid cells or counts');}
 /* registries and goals */
 ['grooves','hands','beatlab'].forEach((id,i)=>{if(GAMES[i].id!==id)db('order of the new games');if(!COURSE[id]||!BADGE[id]||!STD[id]||!SHORTN[id]||!LEVEL_NOTES[id]||!LESSON_NOTES[id])db('registry '+id);});
 if(COURSE.grooves!==101||COURSE.hands!==101||COURSE.beatlab!==201||BADGE.grooves.join()!=='life,core'||BADGE.hands.join()!=='warm,support'||BADGE.beatlab.join()!=='life,core'||STD.grooves.acc!==.9||STD.grooves.ab!==30||STD.beatlab.acc!==.9)db('registry values');
 if(LESSON_NOTES.grooves.length!==4)db('Grooves notes: four chapters');
 if(GOAL_KEYS.join()!=='H,T')db('two goals');GOAL_KEYS.forEach(k=>{const Gl=GOALS[k],last={},W=GOAL_WHY[k],used=new Set();Gl.stages.forEach((sg,si)=>sg.steps.forEach(([gid,a,b])=>{if(!GBY[gid]||a<1||b<a||b>GBY[gid].levels.length)db('goal '+k+' step '+gid);
   if((last[gid]||0)+1!==a)db('goal '+k+': '+gid+' does not run on from level 1 without a gap');last[gid]=b;const e=W&&W.steps[gid+':'+a];if(!e||!W.parts.some(p=>p[0]===e[0]))db('GOAL_WHY '+k+' '+gid+':'+a);else used.add(e[0]);}));
  if(!W||W.parts.length<3||W.parts.length>4||W.parts.some(p=>!used.has(p[0])))db('goal '+k+' elements');if(Object.keys(W.steps).length!==Gl.stages.reduce((n,s)=>n+s.steps.length,0))db('goal '+k+' stale GOAL_WHY');
  (Gl.more||[]).forEach(([gid,a,b])=>{if(!GBY[gid]||b>GBY[gid].levels.length||(last[gid]&&a<=last[gid]))db('goal '+k+' appendix '+gid);});});
 const req=GOALS.H.stages.flatMap(s=>s.steps.map(z=>z.join(':')));['hands:1:1','grooves:1:1','pulse:1:2','grooves:2:3','hands:2:3','pulse:3:7','grooves:4:5','twohands:1:4'].forEach(z=>{if(!req.includes(z))db('goal H step '+z);});
 const reqT=GOALS.T.stages.flatMap(s=>s.steps.map(z=>z.join(':')));['rhytheory:1:3','rhydict:1:2','beatlab:1:1','rhydict:3:4','beatlab:2:3'].forEach(z=>{if(!reqT.includes(z))db('goal T step '+z);});
 console.log('beats checked');}
/*BEATSW_END*/
console.log('checked',cnt,'play-converted',conv,'bad',bad,'games',GAMES.length);
if(bad)process.exit(1);

}
const BT=BODY.toString();
eval(src.replace(/const Piano=\(\(\)=>\{[\s\S]*?\}\)\(\);/,"const Piano={note:(m,t,d,v)=>played.push(m),chord:(ms,t)=>played.push(...ms),tick(){},load(){return Promise.resolve()},ready:true,ac(){},now(){return 0}};")+'\n'+BT.slice(BT.indexOf('{')+1,BT.lastIndexOf('}')));
