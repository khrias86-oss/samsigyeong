"""시제품을 실제 손동작으로 끝까지 한다. dist를 /next/ 경로로 띄워 배포 환경과 같게 한다."""
import asyncio,functools,http.server,threading,json,sys,os,gzip,glob
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/play'
os.makedirs(OUT,exist_ok=True);os.makedirs('/tmp/site',exist_ok=True)
if not os.path.islink('/tmp/site/next'):os.symlink(R+'/dist','/tmp/site/next')
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory='/tmp/site'));threading.Thread(target=sv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True,record_video_dir=OUT,record_video_size={'width':390,'height':844})
        g=await c.new_page();er=[];net=[]
        g.on('console',lambda m:er.append(m.text) if m.type=='error' else None);g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:net.append((r.status,r.url)))
        await g.goto(f'http://127.0.0.1:{sv.server_port}/next/');await g.wait_for_function('window.__ready');log={'ready_ms':round(await g.evaluate('__ready'))}
        n=0
        async def shot(k):
            nonlocal n;n+=1;await g.screenshot(path=f'{OUT}/{n:02d}_{k}.png')
        A=.5625;vis=390/844/A
        def px(x,y):return ((x-.5)/vis+.5)*390,y*844
        async def stroke(pts,step=9):
            await g.mouse.move(*pts[0]);await g.mouse.down()
            for a,q in zip(pts,pts[1:]):
                await g.mouse.move(*q,steps=step)
            await g.mouse.up();await g.wait_for_timeout(120)
        async def say():
            k=0
            await g.wait_for_timeout(500)
            while await g.query_selector('.say'):
                k+=1;await shot('say') if k in(1,) else None
                await g.wait_for_timeout(350);await g.click('.say');await g.wait_for_timeout(200)
            return k
        t0=await g.evaluate('performance.now()');await g.wait_for_timeout(700);await shot('first')
        await stroke([(90,470),(300,455)],14);await shot('one_stroke');await g.wait_for_timeout(300)
        for i in range(30):
            if await g.query_selector('.say'):break
            await stroke([(70,400+i%6*30),(320,410+i%6*30)])
        log['say1_ms']=round(await g.evaluate('performance.now()')-t0);await say()
        for lab in('era2','era3'):
            for i in range(60):
                if await g.query_selector('.say') or await g.query_selector('.ring'):break
                await stroke([(110,410+i%4*28),(290,420+i%4*28)])
            log[lab+'_ms']=round(await g.evaluate('performance.now()')-t0);await shot(lab);await say()
        await g.wait_for_selector('.ring');await shot('ring');log['targets_at_ms']=round(await g.evaluate('performance.now()')-t0)
        for (x,y,e) in((.5,.2,2),(.76,.42,3),(.4,.74,1)):
            await g.click(f'.ring .e{e}')
            for i in range(14):
                cx,cy=px(x,y);await stroke([(cx-45,cy-40+i%5*20),(cx+45,cy-40+i%5*20)],7)
                if not await g.query_selector('.ring'):break
            await g.wait_for_timeout(900);await shot(f'target{e}')
        await g.wait_for_timeout(700);await shot('wow_silence');await g.wait_for_timeout(1700);await shot('wow');log['wow_ms']=round(await g.evaluate('performance.now()')-t0)
        await say();await g.wait_for_selector('.end',timeout=6000);await shot('end');log['end']=True
        log['fps_software']=await g.evaluate('window.__fps');log['errors']=er;log['bad']=[x for x in net if x[0]>=400]
        await c.close();await b.close()
    def gz(fs):return sum(len(gzip.compress(open(f,'rb').read())) for f in fs)
    log['first_KB']=round(gz(glob.glob(R+'/dist/assets/*')+glob.glob(R+'/dist/*.html')+glob.glob(R+'/dist/art/*'))/1024);log['sound_KB']=round(gz(glob.glob(R+'/dist/snd/*'))/1024)
    print(json.dumps(log,ensure_ascii=False))
asyncio.run(main())
