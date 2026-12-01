import asyncio, os
from playwright.async_api import async_playwright

BASE = "file:///workspace/work/chaseohyeok-galaxy/index.html"
OUT = "/workspace/work/chaseohyeok-galaxy/shots4"

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1440, "height": 940}, device_scale_factor=2, reduced_motion="reduce")
        pg = await ctx.new_page()
        errs = []
        pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
        await pg.goto(BASE)
        await pg.wait_for_timeout(700)

        async def home():
            for _ in range(6):
                await pg.keyboard.press("Escape")
                await pg.wait_for_timeout(140)

        await pg.screenshot(path=f"{OUT}/01-lock-desktop.png")

        await pg.click("#fingerprint")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=f"{OUT}/02-home-desktop.png")

        await pg.click('[data-app="kakao"]')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f"{OUT}/03-kakao-list.png")

        await pg.click('[data-chat="wife"]')
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=f"{OUT}/04-chat-wife.png")

        await pg.fill("#chatInput", "오늘 늦어서 미안해요. 지금 들어가는 길이에요.")
        await pg.press("#chatInput", "Enter")
        await pg.wait_for_timeout(350)
        await pg.screenshot(path=f"{OUT}/05-chat-typing.png")
        await pg.wait_for_timeout(2600)
        await pg.screenshot(path=f"{OUT}/06-chat-reply.png")

        await pg.click("#chatBack")
        await pg.wait_for_timeout(450)
        await pg.click('[data-chat="sec"]')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f"{OUT}/07-chat-sec.png")
        await pg.click("#chatBack")
        await pg.wait_for_timeout(400)

        await home()
        await pg.wait_for_timeout(300)
        await pg.click('[data-app="notes"]')
        await pg.wait_for_timeout(450)
        await pg.screenshot(path=f"{OUT}/08-notes.png")
        await pg.click('[data-note="0"]')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f"{OUT}/09-note-detail.png")

        await home()
        await pg.click('[data-app="calendar"]')
        await pg.wait_for_timeout(450)
        await pg.click('[data-day="2026-12-24"]')
        await pg.wait_for_timeout(350)
        await pg.screenshot(path=f"{OUT}/10-calendar.png")

        await home()
        await pg.click('[data-app="phone"]')
        await pg.wait_for_timeout(450)
        await pg.screenshot(path=f"{OUT}/11-phone.png")
        await pg.click("#incomingCard")
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=f"{OUT}/12-call-incoming.png")
        await pg.click("#callAccept")
        await pg.wait_for_timeout(20000)
        await pg.screenshot(path=f"{OUT}/13-call-active.png")
        end = pg.locator("#callEnd")
        if await end.count():
            await end.click(timeout=3000)
        await pg.wait_for_timeout(500)

        await home()
        await pg.click('[data-app="gallery"]')
        await pg.wait_for_timeout(450)
        await pg.screenshot(path=f"{OUT}/14-gallery.png")
        await pg.click('[data-photo="0"]')
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"{OUT}/15-gallery-viewer.png")

        print("CONSOLE:", errs or "none")

        mob = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True, reduced_motion="reduce")
        mp = await mob.new_page()
        await mp.goto(BASE)
        await mp.wait_for_timeout(700)
        await mp.screenshot(path=f"{OUT}/16-lock-mobile.png")
        await mp.click("#fingerprint")
        await mp.wait_for_timeout(700)
        await mp.screenshot(path=f"{OUT}/17-home-mobile.png")
        await mp.click('[data-app="kakao"]')
        await mp.wait_for_timeout(400)
        await mp.click('[data-chat="wife"]')
        await mp.wait_for_timeout(500)
        await mp.screenshot(path=f"{OUT}/18-chat-mobile.png")

        await b.close()

asyncio.run(main())
