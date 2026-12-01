import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":1440,"height":940}, reduced_motion="reduce")
        pg = await ctx.new_page()
        await pg.goto("file:///workspace/work/chaseohyeok-galaxy/index.html")
        await pg.wait_for_timeout(500)
        await pg.click("#fingerprint", force=True)
        await pg.wait_for_timeout(600)
        await pg.click('[data-app="kakao"]', force=True)
        await pg.wait_for_timeout(600)
        info = await pg.evaluate("""() => {
          const g = s => { const e=document.querySelector(s); const c=getComputedStyle(e); const r=e.getBoundingClientRect();
            return {sel:s, rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], pos:c.position, top:c.top, bottom:c.bottom, opacity:c.opacity, vis:c.visibility, cls:e.className, z:c.zIndex}; };
          return [g('#screen'), g('#appLayer'), g('#v-kakao-list'), g('#home'), g('.screen')];
        }""")
        for i in info: print(i)
        await b.close()
asyncio.run(main())
