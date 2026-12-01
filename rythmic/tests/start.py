"""Rythmic: start levels headless and muted, take a screenshot of each to rythmic/tests/out/, fail on a page error.
Run: .venv/bin/python rythmic/tests/start.py game:levels…   e.g. pulse:1,5 rhydict:3 beatlab:1-3
A round level is shown on its first question; a continuous level is counted in and shown two seconds into the session.
Beat Lab: the review and preview mix is switched off, and the question is answered by clicking the page's own cells (with the mouse), then Check; it must be marked right."""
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
            cont=pg.evaluate("(()=>{const g=G('%s');g.review=false;g.preview=false;view={name:'lobby',gid:'%s',sel:%d};render();start('%s',%d);return !!GR;})()"%(gid,gid,L,gid,L))
            if cont:pg.wait_for_timeout(400);pg.evaluate("grooveGo()");pg.wait_for_timeout(4500)
            else:pg.wait_for_timeout(600)
            f=out/('start-%s-%d.png'%(gid,L));pg.screenshot(path=str(f),full_page=True)
            if gid=='beatlab':
                todo=pg.evaluate("""(()=>{const q=S.q,c=[],st=(L,i)=>L.C&&L.C[i]==='x'?1:L.O&&L.O[i]==='x'?2:0;q.grid.edit.forEach(v=>{if(v==='O')return;for(let i=0;i<q.answer[v].length;i++){
                  if(v==='C'&&q.grid.edit.includes('O')){const a=st(S.grid.lanes,i),b=st(q.answer,i),n=(b-a+3)%3;for(let k=0;k<n;k++)c.push(['C',i]);}else if(S.grid.lanes[v][i]!==q.answer[v][i])c.push([v,i]);}});return c;})()""")
                for v,i in todo:pg.locator('rect[data-act="gcell"][data-l="%s"][data-i="%d"]'%(v,i)).click()
                pg.locator('[data-act="gcheck"]').click();pg.wait_for_timeout(300)
                ok=pg.evaluate("S.answers.at(-1).ok");f2=out/('start-%s-%d-answer.png'%(gid,L));pg.screenshot(path=str(f2),full_page=True)
                print('  beat lab %d: %d clicks on the cells, marked %s'%(L,len(todo),'right' if ok else 'WRONG'))
                if not ok:bad.append((gid,L,'answered by clicking, marked wrong'))
            pg.evaluate("(()=>{if(GR)grooveEnd(true);if(S){S.answers=[];quit();}view={name:'home'};render();})()")
            e=errs[n0:];print(gid,L,'continuous' if cont else 'round','ERROR '+e[0] if e else 'ok',f.name)
            if e:bad.append((gid,L,e))
    b.close()
finally: srv.terminate()
print('started: %s'%('all ok' if not bad else '%d with errors'%len(bad)));sys.exit(1 if bad else 0)
