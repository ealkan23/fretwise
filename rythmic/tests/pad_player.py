"""Rythmic: the simulated pad player. Starts a level in pads mode (headless, muted) and calls padPress / padRelease at the times the
running session expects (read from GR.onsets), with the MIDI time stamp of the intended moment, so timer jitter does not count.
Run: .venv/bin/python rythmic/tests/pad_player.py game:level[:fault] …     e.g. pulse:1 twohands:3:swap pulse:13:flat
Faults:  skip  every eighth expected hit left out     late  every hit 120 ms late     swap  hands exchanged (two-hand levels)
         flat  every velocity the same (accent levels)     nokick  no kick (levels with voices)     uneven  velocities spread 40 to 120
Without a fault the take must run clean to the unlock (the level's own rule: 24 clean bars, tight, accents where asked); with a fault it must not.
A voice expected on a hit (o.v) is played on a pad of that voice, in the hit's hand when it has one (o.h); otherwise pad 6 (left) or 7 (right).
Prints, per take: the verdict, the best run of clean bars, hits, misses, extra hits, the accent measure."""
import pathlib,subprocess,time,sys
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent
SIM="""(fault)=>{const ix={n:0};window.__sim=setInterval(()=>{if(!GR||!GR.started||GR.done)return;const now=performance.now()-GR.t0-GR.lat,beat=60000/GR.bpm;
  for(const o of GR.onsets){if(o.sim||o.t>now+(fault==='late'?-120:0)+1)continue;o.sim=1;const k=ix.n++;if(fault==='skip'&&k%8===7)continue;
    let h=o.h;if(fault==='swap'&&h)h=h==='L'?'R':'L';if(fault==='nokick'&&o.v==='K')continue;
    let pad;if(o.v){const ps=padsOfVoice(o.v);pad=ps.find(p=>!h||padHand(p)===h)||ps[0];}else pad=h==='L'?6:7;
    const vel=fault==='flat'?85:fault==='uneven'?(k%2?40:120):o.acc?115:o.v==='C'?75:70,t=GR.t0+GR.lat+o.t+(fault==='late'?120:0);
    padPress(pad,vel,t);if(o.dur!=null&&o.dur>=1.5){const tr=t+o.dur*beat*0.85;setTimeout(()=>padRelease(pad,tr),Math.max(0,tr-performance.now()));}}},2);}"""
def run(pg,gid,L,fault,secs):
    pg.evaluate("""([gid,L])=>{if(GR)grooveEnd(true);STORE.pads=STORE.pads||{};STORE.pads.seen=true;STORE.pads.mute=true;const g=G(gid);g.opts=Object.assign({},g.opts||{},{tapMic:true});g.lvl=L;AVAIL_CLEAR();view={name:'lobby',gid,sel:L};start(gid,L);}""",[gid,L])
    pg.wait_for_timeout(300);pg.evaluate("grooveGo()");pg.evaluate(SIM,fault)
    t0=time.time()
    while time.time()-t0<secs:
        pg.wait_for_timeout(1000)
        if not fault and pg.evaluate("!!GR&&(GR.unlocked||grooveMeets().ok)"):break
    r=pg.evaluate("""()=>{clearInterval(window.__sim);const m=grooveMeets(),hs=GR.onsets.slice(0,GR.res),st={mic:GR.mic,unlocked:GR.unlocked,meets:m.ok,best:Math.max(GR.best||0,GR.hold),hits:hs.filter(o=>o.hit).length,miss:hs.filter(o=>o.hit===false).length,extra:GR.extras.length,
      acc:m.acc==null?null:Math.round(m.acc),accOk:m.accOk,tight:m.t==null?null:Math.round(m.t),lenBad:GR.lenBad};grooveEnd(true);return st;}""")
    return r
args=[a.split(':') for a in sys.argv[1:]]
srv=subprocess.Popen(['python3','-m','http.server','8781'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
bad=0
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--mute-audio','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':1440,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8781/index.html');pg.wait_for_timeout(900)
    for a in args:
        gid,L=a[0],int(a[1]);fault=a[2] if len(a)>2 else ''
        r=run(pg,gid,L,fault,150 if not fault else 45)
        passed=r['unlocked'] or r['meets']
        ok=passed if not fault else not passed
        if not ok or errs:bad+=1
        print('%-8s %-14s %s  %s'%('PASS' if ok and not errs else 'WRONG',gid+':'+str(L)+(':'+fault if fault else ''),'unlocked' if r['unlocked'] else 'meets the rule' if r['meets'] else 'not passed',
              ' '.join('%s=%s'%(k,v) for k,v in r.items() if k not in('unlocked','meets'))),flush=True)
        if errs:print('  page errors:',errs[:3]);errs.clear()
    b.close()
finally: srv.terminate()
print('pad player: %s'%('all as expected' if not bad else '%d not as expected'%bad));sys.exit(1 if bad else 0)
