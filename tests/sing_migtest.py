"""Sing It: "Match the note" moved from level 16 to level 1 (2 Dec 2026, REORDERS34 / flag r60). Headless and muted.
The same store is loaded by the code before the move (git HEAD~ of the change: tests/out/sing_old.html, written from the commit given
as argument, default HEAD) and by the working file. Checks: every game but Sing It is identical between the two; Sing It's totals are equal and every
per-level record, item, log entry, history point and round is on its new number; the frontier is the level it was; every level keeps
"passed" and "open" under its new number; level 1 is open; a second load changes nothing. On the user's store copy and on made-up players.
Usage: .venv/bin/python tests/sing_migtest.py <store.json> [old commit]"""
import subprocess,time,json,pathlib,sys,copy
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent;raw=pathlib.Path(sys.argv[1]).read_text();old=sys.argv[2] if len(sys.argv)>2 else 'HEAD'
(root/'tests/out').mkdir(exist_ok=True);(root/'tests/out/sing_old.html').write_text(subprocess.run(['git','show',old+':src/fretwise.html'],cwd=root,capture_output=True,text=True,check=True).stdout)
mp=lambda L:1 if L==16 else L+1 if L<=15 else L
JS="""()=>{GAMES.forEach(x=>G(x.id));saveLocal();return localStorage.getItem('fretwise-v1');}"""
ST="()=>({passed:Array.from({length:17},(_,i)=>lvPassed('sing',i+1)),open:Array.from({length:17},(_,i)=>lvOpen('sing',i+1)),name:GBY.sing.levels[G('sing').lvl-1].n,lvl:G('sing').lvl})"
def run(pg,url,store):
  pg.goto(url);pg.evaluate("r=>{localStorage.clear();localStorage.setItem('fretwise-v1',r)}",store);pg.reload();pg.wait_for_timeout(1500)
  a=pg.evaluate(JS);st=pg.evaluate(ST);pg.reload();pg.wait_for_timeout(1500);b=pg.evaluate(JS);return json.loads(a),json.loads(b),st
def moved(g0,g1):
  ok=True;out=[]
  for f in ['n','c','ms','pn','pc','time']:
    good=(g0.get(f) or 0)==(g1.get(f) or 0);ok&=good;out.append(f'{f} {g0.get(f)} = {g1.get(f)} {"ok" if good else "MISMATCH"}')
  for f in ['items','pl','rl','sessions','days']:
    good=len(g0.get(f) or [])==len(g1.get(f) or []);ok&=good;out.append(f'{f} {len(g0.get(f) or [])} = {len(g1.get(f) or [])} {"ok" if good else "MISMATCH"}')
  km=lambda o:{mp(int(k)):v for k,v in (o or {}).items()};ki=lambda o:{int(k):v for k,v in (o or {}).items()}
  for f in ['lc','hist','ht','hs']:
    good=km(g0.get(f))==ki(g1.get(f));ok&=good;out.append(f'{f} on its new numbers {"ok" if good else "MISMATCH "+str(km(g0.get(f)))+" / "+str(ki(g1.get(f)))}')
  for k in (g0.get('hm') or {}):
    good=km(g0['hm'][k])==ki((g1.get('hm') or {}).get(k));ok&=good;out.append(f'hm.{k} {"ok" if good else "MISMATCH"}')
  good=sorted((k,mp(v['lv']) if v.get('lv') else None) for k,v in (g0.get('items') or {}).items())==sorted((k,v.get('lv')) for k,v in (g1.get('items') or {}).items());ok&=good;out.append(f'items on their new levels {"ok" if good else "MISMATCH"}')
  for f,key in [('pl','lv'),('rl','L'),('sessions','L')]:
    good=[mp(e[key]) if e.get(key) else None for e in (g0.get(f) or [])]==[e.get(key) for e in (g1.get(f) or [])];ok&=good;out.append(f'{f} on its new levels {"ok" if good else "MISMATCH"}')
  return ok,out
def player(base,**kw):
  d=json.loads(base);g=d['games'].setdefault('sing',{});g.update({'lvl':1,'last':1,'unl':[],'skip':[],'hist':{},'lc':{},'items':{},'pl':[],'rl':[],'sessions':[],'n':0,'c':0})
  g.setdefault('mig',{}).pop('r60',None)
  for L in kw.get('clean',[]):
    g['hist'][str(L)]=[1]*20;g['lc'][str(L)]={'s':0,'g':20};g['n']+=20;g['c']+=20;g['items']['k%d'%L]={'n':20,'c':20,'lv':L,'r':'11111111'};g['pl'].append({'t':1,'lv':L,'k':'k%d'%L,'ok':1});g['rl'].append({'t':1,'L':L,'n':20,'c':20,'m':'g'});g['sessions'].append({'t':1,'L':L,'n':20,'c':20})
  for k in ['lvl','last','unl','skip']:
    if k in kw:g[k]=kw[k]
  return json.dumps(d)
srv=subprocess.Popen(['python3','-m','http.server','8797'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
OLD='http://localhost:8797/tests/out/sing_old.html';NEW='http://localhost:8797/src/fretwise.html';allok=True
CASES=[("the user's store",raw,None),
  ('made-up: never played',player(raw),1),
  ('made-up: frontier 5, levels 1-4 clean, 2 in skip, 7 open, last 4',player(raw,lvl=5,last=4,unl=[7],skip=[2],clean=[1,3,4]),5),
  ('made-up: frontier 3, Match the note (old 16) already clean',player(raw,lvl=3,last=16,clean=[1,2,16]),3),
  ('made-up: frontier on the old 16, 1-15 clean',player(raw,lvl=16,last=16,clean=list(range(1,16))),16),
  ('made-up: frontier 17, all sixteen clean',player(raw,lvl=17,last=17,clean=list(range(1,17))),17)]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--mute-audio']);pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    for name,store,was in CASES:
      O,O2,so=run(pg,OLD,store);A,C,sn=run(pg,NEW,store);g0=O['games']['sing'];g1=A['games']['sing'];print('=====',name)
      ok,out=moved(g0,g1);print('  '+'\n  '.join(out))
      print('  before: frontier',g0.get('lvl'),f'“{so["name"]}”','skip',g0.get('skip'),'unl',g0.get('unl'),'last',g0.get('last'))
      print('  after:  frontier',g1.get('lvl'),f'“{sn["name"]}”','skip',g1.get('skip'),'unl',g1.get('unl'),'last',g1.get('last'))
      diff=[k for k in set(O['games'])|set(A['games']) if k!='sing' and json.dumps(O['games'].get(k),sort_keys=True)!=json.dumps(A['games'].get(k),sort_keys=True)];print('  other games changed:',diff);ok&=not diff
      tl=[k for k in set(O)|set(A) if k!='games' and json.dumps(O.get(k),sort_keys=True)!=json.dumps(A.get(k),sort_keys=True)];print('  top-level keys changed:',tl);ok&=not tl
      again=json.dumps(A,sort_keys=True)==json.dumps(C,sort_keys=True);print('  second load a no-op:',again);ok&=again
      w=g0.get('lvl') or 1;want=w+1 if w<=15 else 17;good=g1.get('lvl')==want;print('  frontier',want,'expected:',good);ok&=good
      lost=[L for L in range(1,18) if so['passed'][L-1] and not sn['passed'][mp(L)-1]];gained=[mp(L) for L in range(1,18) if not so['passed'][L-1] and sn['passed'][mp(L)-1]];print('  passed levels lost:',lost,'gained:',gained);ok&=not lost and not gained
      shut=[L for L in range(1,18) if so['open'][L-1] and not sn['open'][mp(L)-1]];print('  open levels now locked:',shut,'· level 1 open:',sn['open'][0]);ok&=not shut and sn['open'][0]
      print('  ',"OK" if ok else "FAILED");allok&=ok
    print('page errors:',errs);allok&=not errs
finally:srv.terminate()
print('ALL OK' if allok else 'SOMETHING FAILED');sys.exit(0 if allok else 1)
