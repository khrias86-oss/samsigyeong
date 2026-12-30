import asyncio,json,time,re,sys
from playwright.async_api import async_playwright
import http.server,threading,functools
D='/home/claude/samsigyeong/legacy/v4'
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=D)
class S(http.server.ThreadingHTTPServer):
    def handle_error(self,*a): pass
H.log_message=lambda *a:None if False else None
srv=S(('127.0.0.1',8123),http.server.SimpleHTTPRequestHandler if False else H)
threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8123/'
VIS="""()=>{const b=[...document.querySelectorAll('.choice-btn')].map(e=>{const r=e.getBoundingClientRect();return {t:e.textContent.slice(0,40),top:Math.round(r.top),bottom:Math.round(r.bottom),h:Math.round(r.height)}});
const dock=document.querySelector('.dial-dock').getBoundingClientRect();const vis=document.querySelector('.stage-visual').getBoundingClientRect();
return {b,dockTop:Math.round(dock.top),art:Math.round(vis.height),docH:document.documentElement.scrollHeight,vh:innerHeight,overX:document.documentElement.scrollWidth>innerWidth,stats:document.getElementById('stats-strip').textContent}}"""
async def main():
    R={}
    async with async_playwright() as p:
        b=await p.chromium.launch()
        c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='ko-KR')
        pg=await c.new_page();errs=[];bytes_=[]
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
        async def rs(r):
            try:bytes_.append((r.url,len(await r.body())))
            except Exception:pass
        pg.on('response',lambda r:asyncio.create_task(rs(r)))
        t=time.time();await pg.goto(U,wait_until='networkidle');R['load_s']=round(time.time()-t,2)
        await pg.screenshot(path='out/first.png');R['first']=await pg.evaluate(VIS)
        R['initial_bytes']=sum(x[1] for x in bytes_)
        # touch on art / drag on art does anything?
        h0=await pg.evaluate("document.getElementById('stage').innerHTML")
        await pg.mouse.move(100,300);await pg.mouse.down();await pg.mouse.move(300,350,steps=10);await pg.mouse.up()
        R['drag_art_changes']=h0!=await pg.evaluate("document.getElementById('stage').innerHTML")
        # full run
        scenes=[];clicks=0;chars=0
        for i in range(120):
            txt=await pg.evaluate("document.getElementById('stage').innerText");chars+=len(re.sub(r'\s','',txt))
            v=await pg.evaluate(VIS);cid=await pg.evaluate("document.getElementById('ch-title').textContent");art=await pg.evaluate("document.getElementById('scene-art').src.split('/').pop()")
            first=[x for x in v['b']]
            scenes.append(dict(i=i,ch=cid[:5],art=art,n=len(first),fold=(first[0]['bottom']<=v['dockTop']) if first else None,top=first[0]['top'] if first else None,stats=v['stats']))
            if i in(1,3): await pg.screenshot(path=f'out/s{i}.png')
            btn=await pg.query_selector('button[data-cidx]') or await pg.query_selector('#advance-chapter')
            if not btn:break
            if len(first)>=8 and "router" not in R:
                await pg.screenshot(path='out/router.png',full_page=True);R['router']={'stats':v['stats'],'buttons':[x['t'] for x in first],'disabled':await pg.evaluate("[...document.querySelectorAll('.choice-btn')].filter(b=>b.disabled).length")}
            await btn.click();clicks+=1;await pg.wait_for_timeout(30)
        R['run']=dict(clicks=clicks,chars=chars,min_at_500cpm=round(chars/500,1),scenes=len(scenes),below_fold=sum(1 for s in scenes if s['fold'] is False),withbtn=sum(1 for s in scenes if s['fold'] is not None))
        R['scenes']=scenes
        # secret ending from zero state
        await pg.reload();await pg.click('#btn-next-ch');await pg.screenshot(path='out/drawer.png')
        await pg.click('.ch-chip:has-text("Ch.10")')
        for i in range(4):
            x=await pg.query_selector('button[data-cidx]:has-text("SECRET")')
            if x:break
            await (await pg.query_selector('button[data-cidx]')).click()
        await x.click();R['secret_from_zero']=dict(stats=(await pg.evaluate(VIS))['stats'],text=(await pg.evaluate("document.getElementById('stage').innerText"))[:160]);await pg.screenshot(path='out/secret.png')
        # save persistence
        await pg.reload();R['after_reload']=await pg.evaluate("document.getElementById('ch-title').textContent")
        for name in ['WOW #4','FakeChoice']:pass
        R['errors']=errs
        # small text
        R['font_px']=await pg.evaluate("[...new Set([...document.querySelectorAll('body *')].filter(e=>e.children.length==0&&e.textContent.trim()).map(e=>getComputedStyle(e).fontSize))]")
        await b.close()
    json.dump(R,open('out/audit.json','w'),ensure_ascii=False,indent=1)
    S2=R.pop('scenes');print(json.dumps(R,ensure_ascii=False,indent=1))
    for s in S2:print(s['i'],s['ch'],s['art'],s['n'],s['fold'],s['top'])
asyncio.run(main())
