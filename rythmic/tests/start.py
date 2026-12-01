"""Rythmic: start levels headless and muted, take a screenshot of each to rythmic/tests/out/, fail on a page error.
Run: .venv/bin/python rythmic/tests/start.py game:levels…   e.g. pulse:1,5 rhydict:3 beatlab:1-3
A round level is shown on its first question; a continuous level is counted in and shown two seconds into the session."""
import pathlib,subprocess,time,sys
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent;out=root/'tests'/'out';out.mkdir(exist_ok=True)
def levels(s):
    r=[]
    for part in s.split(','):
        a,_,b=part.partition('-');r+=list(range(int(a),int(b or a)+1))
    return r
args=[(a.split(':')[0],levels(a.split(':')[1])) for a in sys.argv[1:]]
srv=subprocess.Popen(['python3','-m','http.server','8797'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
bad=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--mute-audio','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':1440,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8797/index.html');pg.wait_for_timeout(900)
    for gid,Ls in args:
        for L in Ls:
            n0=len(errs)
            cont=pg.evaluate("(()=>{view={name:'lobby',gid:'%s',sel:%d};render();start('%s',%d);return !!GR;})()"%(gid,L,gid,L))
            if cont:pg.wait_for_timeout(400);pg.evaluate("grooveGo()");pg.wait_for_timeout(4500)
            else:pg.wait_for_timeout(600)
            f=out/('start-%s-%d.png'%(gid,L));pg.screenshot(path=str(f),full_page=True)
            pg.evaluate("(()=>{if(GR)grooveEnd(true);if(S){S.answers=[];quit();}view={name:'home'};render();})()")
            e=errs[n0:];print(gid,L,'continuous' if cont else 'round','ERROR '+e[0] if e else 'ok',f.name)
            if e:bad.append((gid,L,e))
    b.close()
finally: srv.terminate()
print('started: %s'%('all ok' if not bad else '%d with errors'%len(bad)));sys.exit(1 if bad else 0)
