import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":1440,"height":940}, device_scale_factor=1, reduced_motion="reduce")
        pg = await ctx.new_page()
        await pg.goto("file:///workspace/work/chaseohyeok-galaxy/index.html")
        await pg.wait_for_timeout(400)
        await pg.click("#fingerprint", force=True)
        await pg.wait_for_timeout(600)
        await pg.click('[data-app="kakao"]', force=True)
        await pg.wait_for_timeout(600)
        res = await pg.evaluate("""() => {
          const pts=[[900,700],[900,300],[900,150],[760,500]];
          const out = pts.map(([x,y])=>{const e=document.elementFromPoint(x,y); return [x,y, e? (e.tagName+'.'+e.className):'none'];});
          const home=document.querySelector('#home'); const cs=getComputedStyle(home);
          out.push(['home', cs.opacity, cs.visibility, cs.zIndex, cs.transform]);
          return out;
        }""")
        for r in res: print(r)
        await pg.evaluate("document.querySelector('#home').style.display='none'")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path="/workspace/work/chaseohyeok-galaxy/_dbg_nohome.png")
        await b.close()
asyncio.run(main())
