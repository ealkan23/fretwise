"""Rythmic: render every page, every level page, every notes page and every statistics page, on a blank store and on a made-up store
with answers in three games (rounds of Rhythm Theory and Rhythm Dictation answered right and wrong, a Pulse & Feel session tapped by a
simulated player). Fails on a page error, NaN or undefined in the markup. Headless and muted.
Run: .venv/bin/python rythmic/tests/pages_check.py"""
import pathlib,subprocess,time,sys
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent
srv=subprocess.Popen(['python3','-m','http.server','8796'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
bad=[]
MAKE="""async()=>{
  const round=(gid,L,n)=>{start(gid,L);for(let i=0;i<n;i++){const q=S.q;const right=i%4!==3;
    if(q.ui==='rhywrite')answer(right?q.answer.map(e=>({...e})):[{t:0,d:q.bars*q.meter}]);else answer(right?q.answer:(q.choices||[]).find(c=>c!==q.answer));
    if(S.i<S.round)nextQ();else break;}if(view.name==='play')finish();};
  round('rhytheory',1,12);round('rhytheory',2,12);round('rhydict',1,12);
  start('pulse',1);await new Promise(r=>setTimeout(r,300));grooveGo();
  await new Promise(r=>{const t0=performance.now();const iv=setInterval(()=>{if(!GR||!GR.started)return;const now=performance.now()-GR.t0-GR.lat;
    for(const o of GR.onsets){if(o.hit===null&&!o.sim&&now>=o.t){o.sim=1;grooveHit(o.h);}}if(performance.now()-t0>14000){clearInterval(iv);r();}},3);});
  grooveEnd();return Object.keys(STORE.games).map(k=>k+':'+STORE.games[k].n).join(' ');}"""
def pages(pg,tag):
    R=lambda js:pg.evaluate("(()=>{try{%s;render();const h=document.getElementById('app').innerHTML.replace(/data-[a-z]+=\"[^\"]*\"/g,'');return /\\bundefined\\b|\\bNaN\\b/.test(h)?'NaN/undefined in markup':'ok'}catch(e){return e.stack.split('\\n').slice(0,2).join(' ')}})()"%js)
    for v in ['home','path','tree','overview','metro','pads']:
        r=R("view={name:'%s'}"%v)
        if r!='ok':bad.append((tag,v,r))
    for js in ["view={name:'home',list:true}","view={name:'master',cat:'rhythm'}","view={name:'fix',list:[]}"]:
        r=R(js)
        if r!='ok':bad.append((tag,js,r))
    for k in pg.evaluate("Object.keys(GOALS)"):
        r=R("goalOpen('%s')"%k)
        if r!='ok':bad.append((tag,'goal',k,r))
    for x,n in pg.evaluate("GAMES.map(x=>[x.id,x.levels.length])"):
        for v in ['stats','notes']:
            r=R("view={name:'%s',gid:'%s'}"%(v,x))
            if r!='ok':bad.append((tag,v,x,r))
        for L in range(1,n+1):
            r=R("view={name:'lobby',gid:'%s',sel:%d,det:%d}"%(x,L,L))
            if r!='ok':bad.append((tag,'lobby',x,L,r))
        if pg.evaluate("GAMES.find(g=>g.id==='%s').tap"%x):
            r=R("view={name:'stats',gid:'%s',inp:'g'}"%x)
            if r!='ok':bad.append((tag,'stats pads',x,r))
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--mute-audio','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':1440,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    # Fretwise lives on the same site: a fretwise-v1 value put there before Rythmic loads must come out byte-identical, and no fretwise-* database may appear
    FW='{"games":{"pulse":{"n":5,"lvl":3}},"note":"Fretwise progress, not Rythmic\'s"}'
    pg.add_init_script("if(localStorage.getItem('fretwise-v1')===null)localStorage.setItem('fretwise-v1',%s)"%repr(FW))
    pg.goto('http://localhost:8796/index.html');pg.wait_for_timeout(900)
    pages(pg,'blank')
    miss=pg.evaluate("GAMES.filter(x=>!LESSONS[x.id]||(['grooves','hands','beatlab'].includes(x.id)&&!LOBBY_NOTES[x.id])).map(x=>x.id)")
    if miss:bad.append(('no lesson card or lobby note',miss))
    made=pg.evaluate(MAKE);print('made-up store:',made)
    if pg.evaluate("['rhytheory','rhydict','pulse'].filter(k=>!(STORE.games[k]&&STORE.games[k].n>0)).length"):bad.append(('made-up store has no answers in three games',made))
    pg.reload();pg.wait_for_timeout(900);pages(pg,'made-up')
    fw=pg.evaluate("localStorage.getItem('fretwise-v1')");dbs=pg.evaluate("indexedDB.databases().then(d=>d.map(x=>x.name))")
    print('fretwise-v1 after:','byte-identical' if fw==FW else 'CHANGED','· databases:',dbs,'· rythmic-v1:',pg.evaluate("(localStorage.getItem('rythmic-v1')||'').length"),'chars')
    if fw!=FW:bad.append(('fretwise-v1 changed',fw))
    if any('fretwise' in d for d in dbs):bad.append(('a fretwise database was opened',dbs))
    bad+=[('pageerror',e) for e in errs];b.close()
finally: srv.terminate()
for x in bad:print('BAD',x)
print('pages checked: %s'%('all ok' if not bad else '%d problems'%len(bad)));sys.exit(1 if bad else 0)
