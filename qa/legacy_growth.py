import asyncio,time,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844});er=[]
        pg.on('pageerror',lambda e:er.append(str(e)))
        await pg.goto('file:///home/claude/src01/samsigyeong-game/dist_html5/index.html')
        out=[]
        for i in range(1,27):
            btn=await pg.query_selector('button[data-cidx]') or await pg.query_selector('#advance-chapter')
            t=await pg.evaluate("(b)=>{const t=performance.now();b.click();return performance.now()-t}",btn)
            out.append((i,round(t,1),len(er)))
        print(out);print(er[:1], await pg.evaluate("document.getElementById('ch-title').textContent"))
        await b.close()
asyncio.run(main())
