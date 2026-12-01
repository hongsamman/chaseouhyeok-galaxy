import asyncio, sys
from playwright.async_api import async_playwright

async def shot(b, name, dsf, killbf):
    ctx = await b.new_context(viewport={"width":1440,"height":940}, device_scale_factor=dsf, reduced_motion="reduce")
    pg = await ctx.new_page()
    await pg.goto("file:///workspace/work/chaseohyeok-galaxy/index.html")
    if killbf:
        await pg.add_style_tag(content="*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}")
    await pg.wait_for_timeout(400)
    await pg.click("#fingerprint", force=True)
    await pg.wait_for_timeout(600)
    await pg.click('[data-app="kakao"]', force=True)
    await pg.wait_for_timeout(700)
    await pg.screenshot(path=f"/workspace/work/chaseohyeok-galaxy/{name}")
    await ctx.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await shot(b, "_dbg_dsf1.png", 1, False)
        await shot(b, "_dbg_nobf.png", 2, True)
        await b.close()
asyncio.run(main())
