import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":1440,"height":940}, device_scale_factor=2, reduced_motion="reduce")
        pg = await ctx.new_page()
        await pg.goto("file:///workspace/work/chaseohyeok-galaxy/index.html")
        await pg.wait_for_timeout(500)
        await pg.click("#fingerprint", force=True)
        await pg.wait_for_timeout(700)
        await pg.click('[data-app="kakao"]', force=True)
        await pg.wait_for_timeout(800)
        info = await pg.evaluate("""() => {
          const out=[];
          for (const s of ['#appLayer','#v-kakao-list','#home','.ktlist .chat-list']) {
            const e=document.querySelector(s); const c=getComputedStyle(e); const r=e.getBoundingClientRect();
            out.push({s, rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], pos:c.position, disp:c.display, op:c.opacity, vis:c.visibility, bg:c.backgroundColor, z:c.zIndex, transform:c.transform});
          }
          const el=document.elementFromPoint(1100,600);
          out.push({at1100_600: el ? el.className+'|'+el.tagName : 'none'});
          return out;
        }""")
        for i in info: print(i)
        await pg.screenshot(path="/workspace/work/chaseohyeok-galaxy/_dbg.png")
        await b.close()
asyncio.run(main())
